export function validatePrompt(prompt) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new TypeError("Prompt must be a non-empty string.");
  }
}
