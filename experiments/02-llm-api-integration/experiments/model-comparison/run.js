import { writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

import { BENCHMARK_CONFIG, MODELS, EVALUATION_PROMPTS } from "./config.js";

import { validateEnvironment } from "../../config/env.js";
import { createGroqClient } from "../../config/groq.client.js";
import { getModelPricing } from "../../config/model-pricing.js";

import { generateResponse } from "../../services/groq-sdk.service.js";
import { normalizeGroqResponse } from "../../normalizers/groq.normalizer.js";
import { getErrorMessage } from "../../utils/get-error-message.js";

const smokeMode = process.argv.includes("--smoke");

// Keep the saved configuration consistent with the actual execution.
const config = {
  ...BENCHMARK_CONFIG,
  repetitions: smokeMode ? 1 : BENCHMARK_CONFIG.repetitions,
  warmupRequestsPerModel: smokeMode
    ? 0
    : BENCHMARK_CONFIG.warmupRequestsPerModel,
};

const evaluationPrompts = smokeMode
  ? EVALUATION_PROMPTS.slice(0, 1)
  : EVALUATION_PROMPTS;

/**
 * Executes one measured model request.
 * Individual failures are recorded without stopping the benchmark.
 */
async function runSingleEvaluation(model, evaluation, client, round) {
  const result = {
    modelId: model.id,
    modelName: model.name,
    promptId: evaluation.id,
    category: evaluation.category,
    round,
    success: false,
    response: null,
    error: null,
  };

  try {
    const requestStartTime = performance.now();

    const rawResponse = await generateResponse(evaluation.prompt, client, {
      model: model.id,
      maxCompletionTokens: config.maxCompletionTokens,
    });

    const latencyMs = performance.now() - requestStartTime;

    const pricing = getModelPricing(rawResponse?.model);

    result.response = normalizeGroqResponse(rawResponse, {
      latencyMs,
      pricing,
    });

    result.success = true;
  } catch (error) {
    result.error = getErrorMessage(error);
  }

  return result;
}

/**
 * Executes warm-up requests before collecting measured results.
 * Warm-up responses are excluded from benchmark statistics.
 */
async function runWarmup(client) {
  if (config.warmupRequestsPerModel === 0) {
    return;
  }

  console.log("Starting warm-up requests...\n");

  const prompt = "Reply with only the word Hello.";

  for (let round = 1; round <= config.warmupRequestsPerModel; round++) {
    for (const model of MODELS) {
      console.log(`Warming up ${model.name}...`);

      try {
        await generateResponse(prompt, client, {
          model: model.id,
          maxCompletionTokens: 128,
        });

        console.log("Warm-up completed.");
      } catch (error) {
        console.error(`Warm-up failed: ${getErrorMessage(error)}`);
      }

      // Maintain the request interval even after a failed warm-up.
      await delay(config.requestDelayMs);
    }
  }

  console.log();
}

/**
 * Runs the comparison sequentially and saves the results
 * for independent analysis.
 */
async function runBenchmark() {
  validateEnvironment();

  const client = createGroqClient();
  const results = [];

  let requestNumber = 0;
  let comparisonNumber = 0;

  const totalRequests =
    MODELS.length * evaluationPrompts.length * config.repetitions;

  const mode = smokeMode ? "SMOKE" : "FULL";

  console.log("=".repeat(45));
  console.log("MODEL COMPARISON");
  console.log("=".repeat(45));

  console.log(`Mode: ${mode}`);
  console.log(`Models: ${MODELS.length}`);
  console.log(`Prompts: ${evaluationPrompts.length}`);
  console.log(`Repetitions: ${config.repetitions}`);
  console.log(`Total measured requests: ${totalRequests}\n`);

  await runWarmup(client);

  for (const evaluation of evaluationPrompts) {
    for (let round = 1; round <= config.repetitions; round++) {
      // Alternate model order across the entire experiment.
      const orderedModels =
        comparisonNumber % 2 === 0 ? MODELS : [...MODELS].reverse();

      comparisonNumber++;

      for (const model of orderedModels) {
        requestNumber++;

        console.log(
          `[${requestNumber}/${totalRequests}] ${model.name} | ` +
            `${evaluation.category} | Round ${round}`,
        );

        const result = await runSingleEvaluation(
          model,
          evaluation,
          client,
          round,
        );

        results.push(result);

        if (result.success) {
          const latency = result.response.performance.latencyMs;

          console.log(`SUCCESS - ${latency.toFixed(2)} ms\n`);
        } else {
          console.error(`FAILED - ${result.error}\n`);
        }

        // Avoid an unnecessary delay after the final request.
        if (requestNumber < totalRequests) {
          await delay(config.requestDelayMs);
        }
      }
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    mode,
    config,
    models: MODELS,
    results,
  };

  // Resolve the output file relative to this module.
  const resultsFile = new URL("./results.json", import.meta.url);

  await writeFile(resultsFile, JSON.stringify(report, null, 2), "utf8");

  const successfulRequests = results.filter((result) => result.success).length;

  const failedRequests = results.length - successfulRequests;

  console.log("=".repeat(45));
  console.log("EXPERIMENT COMPLETED");
  console.log("=".repeat(45));

  console.log(`Successful requests: ${successfulRequests}`);
  console.log(`Failed requests: ${failedRequests}`);
  console.log("Results saved to results.json");
}

try {
  await runBenchmark();
} catch (error) {
  console.error(`Benchmark failed: ${getErrorMessage(error)}`);
  process.exitCode = 1;
}
