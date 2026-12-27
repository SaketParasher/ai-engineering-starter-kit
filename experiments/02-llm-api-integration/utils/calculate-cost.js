const TOKENS_PER_MILLION = 1_000_000;

/**
 * Calculate the estimated cost of a token quantity
 * using a price expressed per million tokens.
 *
 * Returns null when the token count or price is invalid.
 */
export function calculateTokenCost(tokens, pricePerMillion) {
  if (!Number.isSafeInteger(tokens) || tokens < 0) {
    return null;
  }

  if (!Number.isFinite(pricePerMillion) || pricePerMillion < 0) {
    return null;
  }

  const cost = (tokens * pricePerMillion) / TOKENS_PER_MILLION;

  return Number.isFinite(cost) ? cost : null;
}

/**
 * Estimate the input, output and total cost of an LLM request.
 *
 * This calculation assumes that the reported output tokens
 * already include any applicable reasoning tokens.
 */
export function calculateRequestCost(usage, pricing) {
  const inputCost = calculateTokenCost(
    usage?.inputTokens,
    pricing?.inputPerMillion,
  );

  const outputCost = calculateTokenCost(
    usage?.outputTokens,
    pricing?.outputPerMillion,
  );

  // Preserve partial costs when complete usage data is unavailable.
  const totalCost =
    inputCost !== null && outputCost !== null ? inputCost + outputCost : null;

  return {
    currency: "USD",
    inputCost,
    outputCost,
    totalCost,
  };
}
