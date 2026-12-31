import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

/**
 * Load a published JSON dataset relative to this module.
 */
async function loadSample(name) {
  const file = new URL(`./samples/${name}.json`, import.meta.url);

  const content = await readFile(file, "utf8");

  return JSON.parse(content);
}

/**
 * Identify a unique benchmark observation using its
 * model, evaluation prompt and repetition number.
 */
function getObservationKey(record) {
  return [record.modelId, record.promptId, record.round].join("/");
}

/**
 * Convert a fractional score into a percentage.
 * Rounding is applied only when presenting results.
 */
function formatPercentage(value) {
  return `${(value * 100).toFixed(2)}%`;
}

async function analyzeQuality() {
  const { models, results, config } = await loadSample("benchmark-results");

  const { prompts, reviews, method } = await loadSample("quality-evaluation");

  const observations = new Set(results.map(getObservationKey));

  const scores = new Map(
    reviews.map((review) => [getObservationKey(review), review.passed]),
  );

  const expectedCount = models.length * prompts.length * config.repetitions;

  // This analyzer targets the published 36-response dataset.
  assert.equal(expectedCount, 36);

  assert.equal(
    results.length,
    expectedCount,
    "Unexpected benchmark observation count.",
  );

  assert.equal(
    reviews.length,
    expectedCount,
    "Unexpected quality review count.",
  );

  assert.equal(
    observations.size,
    expectedCount,
    "Duplicate benchmark observation.",
  );

  assert.equal(scores.size, expectedCount, "Duplicate quality review.");

  const rows = prompts.map((prompt) => ({
    Category: prompt.category,
  }));

  const overall = {
    Category: "Overall",
  };

  for (const model of models) {
    let categoryTotal = 0;

    for (const [index, prompt] of prompts.entries()) {
      let responseScoreTotal = 0;

      for (let round = 1; round <= config.repetitions; round++) {
        const key = getObservationKey({
          modelId: model.id,
          promptId: prompt.id,
          round,
        });

        const flags = scores.get(key);

        assert.ok(
          observations.has(key),
          `Missing benchmark observation: ${key}`,
        );

        assert.ok(
          Array.isArray(flags) &&
            flags.length > 0 &&
            flags.length === prompt.evaluationCriteria.length &&
            flags.every((value) => typeof value === "boolean"),
          `Invalid quality review: ${key}`,
        );

        const satisfiedCriteria = flags.filter(Boolean).length;

        const responseScore = satisfiedCriteria / flags.length;

        responseScoreTotal += responseScore;
      }

      const categoryAverage = responseScoreTotal / config.repetitions;

      rows[index][model.name] = formatPercentage(categoryAverage);

      categoryTotal += categoryAverage;
    }

    // Give every evaluation category equal weight.
    overall[model.name] = formatPercentage(categoryTotal / prompts.length);
  }

  console.log("=".repeat(50));
  console.log("RESPONSE QUALITY ANALYSIS");
  console.log("=".repeat(50));

  console.log("Data source: SAMPLE");
  console.log(`Total evaluated responses: ${reviews.length}`);
  console.log(`Evaluation categories: ${prompts.length}`);
  console.log("Weighting: Equal category weights");
  console.log(`Review method: ${method}`);

  console.log();

  console.table([...rows, overall]);

  console.log("\nScores are calculated from the published review decisions.");

  console.log(
    "No live inference requests or generated code executions are performed.",
  );
}

try {
  await analyzeQuality();
} catch (error) {
  console.error("Quality analysis failed:", error.message);

  process.exitCode = 1;
}
