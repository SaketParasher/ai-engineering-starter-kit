// Usage: node experiments/retry-experiment.js [maxRetries] [timeoutMs]
import Groq from "groq-sdk";

const [retryArg = "2", timeoutArg = "3000", ...extra] = process.argv.slice(2);
const maxRetries = Number(retryArg);
const timeout = Number(timeoutArg);

if (
  extra.length ||
  !retryArg.trim() ||
  !Number.isSafeInteger(maxRetries) ||
  maxRetries < 0
) {
  console.error(
    "Usage: node experiments/retry-experiment.js [maxRetries] [timeoutMs]",
  );
  console.error("maxRetries must be a non-negative integer.");
  process.exit(1);
}

if (!Number.isInteger(timeout) || timeout <= 0 || timeout > 2_147_483_647) {
  console.error("timeoutMs must be a positive integer up to 2147483647.");
  process.exit(1);
}

// Keep this experiment local. No real credentials or .env file are needed.
const client = new Groq({
  apiKey: "mock-api-key",
  baseURL: "http://127.0.0.1:4000",
  timeout,
  maxRetries,
});

console.log(`Max retries: ${maxRetries} | Timeout per attempt: ${timeout} ms`);
const start = performance.now();

try {
  // Make exactly one SDK call. The SDK controls all HTTP retries.
  const response = await client.chat.completions.create({
    model: "dummy-model",
    messages: [{ role: "user", content: "What is the capital of India?" }],
  });
  console.log("Assistant:", response.choices[0].message.content);
} catch (error) {
  console.error("Error class:", error?.constructor?.name ?? "Unknown");
  console.error("HTTP status:", error?.status ?? "N/A");
  process.exitCode = 1;
} finally {
  // Includes every attempt and the time spent waiting between retries.
  console.log(`Total duration: ${(performance.now() - start).toFixed(2)} ms`);
}
