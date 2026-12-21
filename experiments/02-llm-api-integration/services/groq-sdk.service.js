import { validatePrompt } from "../utils/validate-prompt.js";

export async function generateResponse(prompt, client) {
  validatePrompt(prompt);

  return client.chat.completions.create({
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    model: process.env.GROQ_MODEL,
  });
}
