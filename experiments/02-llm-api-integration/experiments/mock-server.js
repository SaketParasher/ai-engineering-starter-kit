// Usage: node experiments/mock-server.js [status] [failure|recovery|timeout] [delayMs]
// Restart the server before each scenario to reset the request counter.
import http from "node:http";

const HOST = "127.0.0.1";
const PORT = 4000;
const CHAT_PATH = "/openai/v1/chat/completions";
const errors = {
  401: { message: "Invalid mock credentials.", type: "authentication_error" },
  429: { message: "Mock rate limit exceeded.", type: "rate_limit_error" },
  500: { message: "Temporary mock server failure.", type: "server_error" },
};

const [status = "500", mode = "failure", delayArg, ...extra] =
  process.argv.slice(2);
const delayMs = Number(delayArg ?? (mode === "timeout" ? 2000 : 0));

if (
  extra.length ||
  !Object.hasOwn(errors, status) ||
  !["failure", "recovery", "timeout"].includes(mode)
) {
  console.error(
    "Usage: node experiments/mock-server.js [401|429|500] [failure|recovery|timeout] [delayMs]",
  );
  process.exit(1);
}

if (
  !Number.isInteger(delayMs) ||
  delayMs < 0 ||
  delayMs > 2_147_483_647 ||
  delayArg?.trim() === "" ||
  (mode === "timeout" && delayMs === 0)
) {
  console.error(
    "Use a non-negative integer delay in ms. Timeout mode requires a positive delay.",
  );
  process.exit(1);
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

function sendCompletion(res, number) {
  sendJson(res, 200, {
    id: `mock-completion-${number}`,
    object: "chat.completion",
    model: "dummy-model",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: "Mock response generated successfully.",
        },
        finish_reason: "stop",
      },
    ],
  });
}

// State belongs to this server process and is shared across client runs.
let requestCount = 0;
let previousArrival;

const server = http.createServer((req, res) => {
  req.resume(); // Drain the request body. This lab only simulates HTTP responses.
  if (req.method === "GET" && req.url === "/") {
    return sendJson(res, 200, { message: "Success" });
  }
  if (req.method !== "POST" || req.url !== CHAT_PATH) {
    return sendJson(res, 404, { error: { message: "Route not found" } });
  }

  const number = ++requestCount;
  const now = performance.now();
  const gap =
    previousArrival === undefined
      ? "N/A"
      : `${(now - previousArrival).toFixed(2)} ms`;
  previousArrival = now;

  // Recovery models a temporary outage. All requests after the first two succeed.
  const recovered = mode === "recovery" && number >= 3;
  const code = recovered ? 200 : Number(status);
  console.log(
    `#${number} ${new Date().toISOString()} | gap: ${gap} | planned HTTP ${code}`,
  );

  if (recovered) return sendCompletion(res, number);

  function sendFailure() {
    if (res.destroyed || res.writableEnded) return;
    sendJson(res, code, { error: errors[status] });
  }

  // Delay both headers and body so the client can time out before any response.
  if (delayMs === 0) return sendFailure();
  const timer = setTimeout(sendFailure, delayMs);
  res.once("close", () => {
    clearTimeout(timer);
    if (!res.writableEnded)
      console.log(`#${number} client disconnected before response`);
  });
});

server.on("error", (error) => {
  console.error(`Mock server failed: ${error.message}`);
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(
    `Listening at http://${HOST}:${PORT} | mode: ${mode} | error: ${status} | delay: ${delayMs} ms`,
  );
});
