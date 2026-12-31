import { readFile } from "node:fs/promises";

/**
 * Keep valid non-negative measurements, including zero.
 * Missing or invalid measurements are excluded.
 */
function getValidValues(values) {
  return values.filter((value) => Number.isFinite(value) && value >= 0);
}

/**
 * Returns the sum of available measurements.
 */
function calculateSum(values) {
  const valid = getValidValues(values);

  if (!valid.length) {
    return null;
  }

  return valid.reduce((total, value) => total + value, 0);
}

/**
 * Calculates the arithmetic mean.
 */
function calculateAverage(values) {
  const valid = getValidValues(values);

  if (!valid.length) {
    return null;
  }

  const sum = valid.reduce((total, value) => total + value, 0);

  return sum / valid.length;
}

/**
 * Calculates the median without modifying the original array.
 */
function calculateMedian(values) {
  const sorted = getValidValues(values).sort((a, b) => a - b);

  if (!sorted.length) {
    return null;
  }

  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 !== 0) {
    return sorted[middle];
  }

  return (sorted[middle - 1] + sorted[middle]) / 2;
}

/**
 * Calculates a percentile using the nearest-rank method.
 */
function calculatePercentile(values, percentile) {
  if (!Number.isFinite(percentile) || percentile <= 0 || percentile > 100) {
    throw new RangeError("Percentile must be greater than 0 and at most 100.");
  }

  const sorted = getValidValues(values).sort((a, b) => a - b);

  if (!sorted.length) {
    return null;
  }

  const rank = Math.ceil((percentile / 100) * sorted.length);

  return sorted[rank - 1];
}

/**
 * Formats numeric measurements for terminal output.
 */
function formatValue(value, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : "N/A";
}

/**
 * Summarizes measured requests for a single model.
 * Failed requests contribute to reliability statistics.
 */
function summarizeModel(model, results) {
  const modelResults = results.filter((result) => result.modelId === model.id);

  const successfulResults = modelResults.filter((result) => result.success);

  const responses = successfulResults.map((result) => result.response);

  const latencies = getValidValues(
    responses.map((response) => response.performance?.latencyMs),
  );

  const queueTimes = responses.map(
    (response) => response.performance?.queueTimeMs,
  );

  const completionTimes = responses.map(
    (response) => response.performance?.completionTimeMs,
  );

  const generationSpeeds = responses.map(
    (response) => response.performance?.tokensPerSecond,
  );

  const inputTokens = responses.map((response) => response.usage?.inputTokens);

  const outputTokens = responses.map(
    (response) => response.usage?.outputTokens,
  );

  const reasoningTokens = responses.map(
    (response) => response.usage?.reasoningTokens,
  );

  const costs = getValidValues(
    responses.map((response) => response.estimatedCost?.totalCost),
  );

  const truncated = responses.filter(
    (response) => response.finishReason === "length",
  ).length;

  const total = modelResults.length;
  const successful = successfulResults.length;

  return {
    model: model.name,

    requests: {
      total,
      successful,
      failed: total - successful,
      successRate: total > 0 ? (successful / total) * 100 : null,
      truncated,
    },

    latency: {
      averageMs: calculateAverage(latencies),
      medianMs: calculateMedian(latencies),
      p95Ms: calculatePercentile(latencies, 95),
      minMs: latencies.length ? Math.min(...latencies) : null,
      maxMs: latencies.length ? Math.max(...latencies) : null,
    },

    performance: {
      averageQueueTimeMs: calculateAverage(queueTimes),
      averageCompletionTimeMs: calculateAverage(completionTimes),
      averageTokensPerSecond: calculateAverage(generationSpeeds),
    },

    usage: {
      averageInputTokens: calculateAverage(inputTokens),
      averageOutputTokens: calculateAverage(outputTokens),
      averageReasoningTokens: calculateAverage(reasoningTokens),
    },

    cost: {
      averageRequestCost: calculateAverage(costs),
      totalEstimatedCost: calculateSum(costs),
      measuredRequests: costs.length,
    },
  };
}

/**
 * Displays model summaries without rounding stored measurements.
 */
function displayComparison(summaries) {
  console.log("\nREQUEST AND LATENCY SUMMARY\n");

  console.table(
    summaries.map(({ model, requests, latency }) => ({
      Model: model,
      Success: requests.successful,
      Failed: requests.failed,
      Truncated: requests.truncated,
      "Success %": formatValue(requests.successRate),
      "Avg ms": formatValue(latency.averageMs),
      "Median ms": formatValue(latency.medianMs),
      "P95 ms": formatValue(latency.p95Ms),
      "Min ms": formatValue(latency.minMs),
      "Max ms": formatValue(latency.maxMs),
    })),
  );

  console.log("\nPERFORMANCE AND TOKEN USAGE\n");

  console.table(
    summaries.map(({ model, performance, usage }) => ({
      Model: model,
      "Avg Queue": formatValue(performance.averageQueueTimeMs),
      "Avg Completion": formatValue(performance.averageCompletionTimeMs),
      "Avg TPS": formatValue(performance.averageTokensPerSecond),
      "Avg Input": formatValue(usage.averageInputTokens),
      "Avg Output": formatValue(usage.averageOutputTokens),
      "Avg Reasoning": formatValue(usage.averageReasoningTokens),
    })),
  );

  console.log("\nESTIMATED COST COMPARISON (USD)\n");

  console.table(
    summaries.map(({ model, cost }) => ({
      Model: model,
      "Priced Requests": cost.measuredRequests,
      "Avg Request Cost": formatValue(cost.averageRequestCost, 8),
      "Total Estimated Cost": formatValue(cost.totalEstimatedCost, 8),
    })),
  );
}

/**
 * Analyze locally generated results or the published
 * historical benchmark without making API requests.
 */
async function analyzeBenchmark() {
  const sampleMode = process.argv.includes("--sample");

  const resultsFile = new URL(
    sampleMode ? "./samples/benchmark-results.json" : "./results.json",
    import.meta.url,
  );

  const fileContent = await readFile(resultsFile, "utf8");

  const report = JSON.parse(fileContent);

  if (!Array.isArray(report?.models) || !Array.isArray(report?.results)) {
    throw new Error("Invalid benchmark report.");
  }

  console.log("=".repeat(45));
  console.log("MODEL PERFORMANCE ANALYSIS");
  console.log("=".repeat(45));

  console.log(`Data source: ${sampleMode ? "SAMPLE" : "LOCAL"}`);

  console.log(`Mode: ${report.mode}`);
  console.log(`Generated at: ${report.generatedAt}`);
  console.log(`Total observations: ${report.results.length}`);

  if (sampleMode) {
    console.log("Using the sanitized historical benchmark dataset.");
  }

  // Use the models recorded when the experiment ran.
  const summaries = report.models.map((model) =>
    summarizeModel(model, report.results),
  );

  displayComparison(summaries);
}

try {
  await analyzeBenchmark();
} catch (error) {
  if (error.code === "ENOENT") {
    console.error("Benchmark results were not found.");

    console.error(
      "Run the benchmark first or use --sample to analyze the published dataset.",
    );
  } else {
    console.error("Analysis failed:", error.message);
  }

  process.exitCode = 1;
}
