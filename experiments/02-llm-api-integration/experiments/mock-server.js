import http from "node:http";

let requestNumber = 0;
let previousRequestTime = null;

const server = http.createServer();
const statusCode = Number(process.argv[2] ?? 500);
const recoveryMode = process.argv[3] === "recovery";
const delay = Number(process.argv[4] ?? 0);

if (![401, 429, 500].includes(statusCode)) {
  throw new Error("Status code must be 401 or 429 or 500");
}

server.on("request", (req, res) => {
  const method = req.method.toLowerCase();
  const url = req.url;
  let elapsedTime = 0;

  const now = Date.now();
  const date = new Date(now);
  console.log(method, url);

  if (method === "get" && url === "/") {
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(
      JSON.stringify({
        message: "Success",
      }),
    );
  }

  if (method === "post" && url === "/openai/v1/chat/completions") {
    console.log(`RequestNumber: ${++requestNumber}`);
    console.log(
      `Request TimeStamp : ${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}:${date.getMilliseconds()}`,
    );
    if (previousRequestTime) {
      elapsedTime = now - previousRequestTime;
      console.log(`Elapsed : ${elapsedTime} ms`);
    }
    previousRequestTime = now;
    if (recoveryMode && requestNumber === 3) {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(
        JSON.stringify({
          id: "mock-completion-001",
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
        }),
      );
    }
  } else if (method !== "post" || url !== "/openai/v1/chat/completions") {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(
      JSON.stringify({
        error: {
          message: "Route not found",
        },
      }),
    );
  }

  setTimeout(() => {
    if (res.destroyed || res.writableEnded) {
      return;
    }

    res.writeHead(statusCode, { "Content-Type": "application/json" });

    res.end(
      JSON.stringify({
        error: {
          message: "Temporary server failure",
          type: "server_error",
          code: "mock_server_error",
        },
      }),
    );
  }, delay);
});

server.listen(4000, "127.0.0.1", () => {
  console.log(
    `mock server is listening on port 4000 with fail status ${statusCode} & recovery mode : ${recoveryMode}`,
  );
});
