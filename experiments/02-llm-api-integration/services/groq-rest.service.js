import { validatePrompt } from "../utils/validate-prompt.js";

export async function generateResponse(prompt) {
  validatePrompt(prompt);
  const requestBody = JSON.stringify({
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    model: process.env.GROQ_MODEL,
  });

  const response = await fetch(
    `${process.env.GROQ_API_ORIGIN}/openai/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: requestBody,
    },
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      `Groq API Error (${response.status}): ${
        data?.error?.message ?? "Request failed"
      }`,
    );
  }
  return data;
}
