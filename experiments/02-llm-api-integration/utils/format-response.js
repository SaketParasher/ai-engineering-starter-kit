// CLI layout configuration.
const OUTPUT_WIDTH = 55;
const LABEL_WIDTH = 22;

const TITLE = "AI RESPONSE";
const SEPARATOR = "=".repeat(OUTPUT_WIDTH);
const SECTION_DIVIDER = "-".repeat(OUTPUT_WIDTH);

const CENTERED_TITLE =
  " ".repeat(Math.floor((OUTPUT_WIDTH - TITLE.length) / 2)) + TITLE;

// Reuse formatter instances across multiple responses.
const tokenFormatter = new Intl.NumberFormat("en-US");

const metricFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Individual LLM requests can cost a small fraction of a cent.
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 8,
  maximumFractionDigits: 8,
});

/**
 * Formats a non-negative integer token count.
 */
function formatTokenCount(value) {
  return Number.isSafeInteger(value) && value >= 0
    ? tokenFormatter.format(value)
    : "N/A";
}

/**
 * Formats a performance metric with its measurement unit.
 */
function formatMetric(value, unit) {
  return Number.isFinite(value) && value >= 0
    ? `${metricFormatter.format(value)} ${unit}`
    : "N/A";
}

/**
 * Formats an estimated request cost in USD.
 */
function formatCost(value) {
  return Number.isFinite(value) && value >= 0
    ? currencyFormatter.format(value)
    : "N/A";
}

/**
 * Aligns labels and preserves valid zero values.
 */
function formatRow(label, value) {
  return `${label.padEnd(LABEL_WIDTH)}: ${value ?? "N/A"}`;
}

/**
 * Converts a normalized LLM response into a human-readable
 * CLI report without modifying the original response.
 *
 * @param {object} response - Normalized LLM response.
 * @returns {string} Formatted CLI report.
 * @throws {TypeError} When the response is not a valid object.
 */
export function formatResponse(response) {
  if (
    response === null ||
    typeof response !== "object" ||
    Array.isArray(response)
  ) {
    throw new TypeError("Normalized response must be a valid object.");
  }

  const {
    provider,
    model,
    providerResponseId,
    finishReason,
    createdAt,
    content,
    usage,
    performance,
    estimatedCost,
  } = response;

  // Keep response-specific data local to each function call.
  const lines = [
    SEPARATOR,
    CENTERED_TITLE,
    SEPARATOR,
    "",

    // Response metadata.
    formatRow("Provider", provider),
    formatRow("Model", model),
    formatRow("Response ID", providerResponseId),
    formatRow("Finish Reason", finishReason),
    formatRow("Created At", createdAt),

    "",
    "ASSISTANT",
    SECTION_DIVIDER,

    // Preserve original Markdown, whitespace and code indentation.
    content ?? "[No assistant text available]",

    "",
    "TOKEN USAGE",
    SECTION_DIVIDER,

    formatRow("Input Tokens", formatTokenCount(usage?.inputTokens)),

    formatRow("Output Tokens", formatTokenCount(usage?.outputTokens)),

    formatRow("Reasoning Tokens", formatTokenCount(usage?.reasoningTokens)),

    formatRow("Total Tokens", formatTokenCount(usage?.totalTokens)),

    "",
    "PERFORMANCE",
    SECTION_DIVIDER,

    formatRow("Queue Time", formatMetric(performance?.queueTimeMs, "ms")),

    formatRow("Prompt Time", formatMetric(performance?.promptTimeMs, "ms")),

    formatRow(
      "Completion Time",
      formatMetric(performance?.completionTimeMs, "ms"),
    ),

    formatRow(
      "Provider Total Time",
      formatMetric(performance?.totalTimeMs, "ms"),
    ),

    formatRow(
      "Provider + Queue",
      formatMetric(performance?.providerTimeWithQueueMs, "ms"),
    ),

    formatRow(
      "Generation Speed",
      formatMetric(performance?.tokensPerSecond, "tokens/sec"),
    ),

    formatRow("Request Latency", formatMetric(performance?.latencyMs, "ms")),

    "",
    "ESTIMATED COST (USD)",
    SECTION_DIVIDER,

    formatRow("Input Cost", formatCost(estimatedCost?.inputCost)),

    formatRow("Output Cost", formatCost(estimatedCost?.outputCost)),

    formatRow("Total Cost", formatCost(estimatedCost?.totalCost)),

    "",
    SEPARATOR,
  ];

  return lines.join("\n");
}
