import { validatePrompt } from "../utils/validate-prompt.js";

/**
 * Generates a chat completion using the Groq SDK.
 *
 * Optional settings allow individual requests to override
 * the configured model and completion token budget.
 */
export async function generateResponse(prompt, client, options = {}) {
  validatePrompt(prompt);

  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Options must be an object.");
  }

  // Preserve the default request structure.
  const body = {
    model: process.env.GROQ_MODEL,

    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  };

  // Override the model only when explicitly provided.
  if (Object.hasOwn(options, "model")) {
    const { model } = options;

    if (typeof model !== "string" || !model.trim()) {
      throw new TypeError("Model must be a non-empty string.");
    }

    body.model = model.trim();
  }

  // Add a completion budget only when requested.
  if (Object.hasOwn(options, "maxCompletionTokens")) {
    const limit = options.maxCompletionTokens;

    if (typeof limit !== "number") {
      throw new TypeError("maxCompletionTokens must be a number.");
    }

    if (!Number.isSafeInteger(limit) || limit <= 0) {
      throw new RangeError("maxCompletionTokens must be a positive integer.");
    }

    body.max_completion_tokens = limit;
  }

  return client.chat.completions.create(body);
}
