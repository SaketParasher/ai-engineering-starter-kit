/**
 * Groq model pricing in USD per one million tokens.
 *
 * These rates are used to estimate request costs.
 * Provider pricing may change over time.
 *
 * Source: https://console.groq.com/docs/models
 * Last verified: 2026-12-27
 */
const MODEL_PRICING_BY_ID = Object.freeze({
  "openai/gpt-oss-20b": Object.freeze({
    inputPerMillion: 0.17,
    outputPerMillion: 0.36,
  }),

  "openai/gpt-oss-120b": Object.freeze({
    inputPerMillion: 0.33,
    outputPerMillion: 0.71,
  }),
});

/**
 * Looks up the configured input and output token prices
 * for a Groq model.
 *
 * @param {string} model - Model identifier returned by Groq.
 * @returns {{ inputPerMillion: number, outputPerMillion: number } | null}
 * The configured pricing, or null when unavailable.
 */
export function getModelPricing(model) {
  if (typeof model !== "string") {
    return null;
  }

  const modelId = model.trim();

  return Object.hasOwn(MODEL_PRICING_BY_ID, modelId)
    ? MODEL_PRICING_BY_ID[modelId]
    : null;
}
