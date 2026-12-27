import {
  calculateProviderTime,
  calculateTokensPerSecond,
  toISOString,
  toMilliseconds,
} from "../utils/metrics.js";

import { calculateRequestCost } from "../utils/calculate-cost.js";

/**
 * Checks whether a value is a non-null, non-array object.
 */
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/**
 * Preserves valid token counts, including zero.
 * Missing or invalid counts are represented as null.
 */
function normalizeTokenCount(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

/**
 * Preserves the original formatting of non-empty text.
 * Whitespace-only strings are treated as unavailable.
 */
function textOrNull(value) {
  return typeof value === "string" && value.trim() ? value : null;
}

/**
 * Normalizes a Groq chat completion into the application's
 * common response structure.
 *
 * The function does not mutate the original response.
 * Pricing and application latency are supplied by the caller.
 */
export function normalizeGroqResponse(response, { latencyMs, pricing } = {}) {
  if (!isRecord(response)) {
    throw new TypeError("Groq response must be a valid object.");
  }

  const { choices, usage: rawUsage } = response;

  if (!Array.isArray(choices) || !isRecord(choices[0])) {
    throw new Error("Groq response must contain at least one valid choice.");
  }

  // This application consumes the first completion choice.
  const { message, finish_reason } = choices[0];

  if (!isRecord(message) || message.role !== "assistant") {
    throw new Error("Groq response is missing a valid assistant message.");
  }

  if (message.content != null && typeof message.content !== "string") {
    throw new TypeError("Assistant content must be a string or null.");
  }

  const finishReason = textOrNull(finish_reason);
  const content = textOrNull(message.content);

  // Token limits and tool requests can produce no visible text.
  if (content === null && !["length", "tool_calls"].includes(finishReason)) {
    throw new Error("Groq response is missing assistant text.");
  }

  // Preserve provider-reported token counts.
  // Reasoning tokens are already included in completion tokens.
  const usage = {
    inputTokens: normalizeTokenCount(rawUsage?.prompt_tokens),

    outputTokens: normalizeTokenCount(rawUsage?.completion_tokens),

    reasoningTokens: normalizeTokenCount(
      rawUsage?.completion_tokens_details?.reasoning_tokens,
    ),

    totalTokens: normalizeTokenCount(rawUsage?.total_tokens),
  };

  const performance = {
    queueTimeMs: toMilliseconds(rawUsage?.queue_time),

    promptTimeMs: toMilliseconds(rawUsage?.prompt_time),

    completionTimeMs: toMilliseconds(rawUsage?.completion_time),

    totalTimeMs: toMilliseconds(rawUsage?.total_time),

    providerTimeWithQueueMs: calculateProviderTime(
      rawUsage?.queue_time,
      rawUsage?.total_time,
    ),

    // Calculate throughput using the original duration in seconds.
    tokensPerSecond: calculateTokensPerSecond(
      usage.outputTokens,
      rawUsage?.completion_time,
    ),

    // Application latency is already measured in milliseconds.
    latencyMs:
      Number.isFinite(latencyMs) && latencyMs >= 0
        ? Number(latencyMs.toFixed(2))
        : null,
  };

  return {
    provider: "groq",
    providerResponseId: textOrNull(response.id),
    model: textOrNull(response.model),

    role: message.role,
    content,
    finishReason,
    createdAt: toISOString(response.created),

    usage,
    performance,

    estimatedCost: calculateRequestCost(usage, pricing),
  };
}
