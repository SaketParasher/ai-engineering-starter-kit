import Groq from "groq-sdk";

const retries = Number(process.argv[2] ?? 2);
if (!Number.isInteger(retries) || retries < 0) {
  throw new Error("maxRetries must be a non-negative Integer");
}

const timeout = Number(process.argv[3] ?? 3000);

const client = new Groq({
  apiKey: "mock-api-key",
  baseURL: "http://127.0.0.1:4000",
  timeout: timeout,
  maxRetries: retries,
});

const startTime = performance.now();
try {
  const response = await client.chat.completions.create({
    model: "dummy-model",
    messages: [
      {
        role: "user",
        content: "What is capital of India?",
      },
    ],
  });

  console.log("RESPONSE -->");
  console.log(response);
} catch (error) {
  console.log("ERROR --> ");
  console.log("Error Class : ", error?.constructor?.name);
  console.log("HTTP Status: ", error?.status ?? "N/A");
} finally {
  const totalDuration = (performance.now() - startTime).toFixed(2);
  console.log(`Total Duration : ${totalDuration} ms`);
}
