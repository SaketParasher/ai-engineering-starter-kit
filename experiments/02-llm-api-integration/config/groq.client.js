import Groq from "groq-sdk";

export function createGroqClient() {
  const client = new Groq({
    apiKey: process.env.GROQ_API_KEY,
    timeout: 30_000,
    maxRetries: 0,
  });

  return client;
}
