import { createGroqClient } from "../config/groq.client.js";
import { validateEnvironment } from "../config/env.js";
import { generateResponse } from "../services/groq-sdk.service.js";
import { getErrorMessage } from "../utils/get-error-message.js";

// Compare token usage across different types of prompts.
const experiments = [
  {
    id: "A",
    category: "Factual",
    prompt: "What is the capital of India? Answer in one word.",
  },
  {
    id: "B",
    category: "Explanation",
    prompt: "Explain JavaScript closures in three short sentences.",
  },
  {
    id: "C",
    category: "Mathematical",
    prompt:
      "A shopkeeper buys 120 items at ₹45 each and sells them at ₹60 each. Calculate the total profit and profit percentage. Return only the final answers.",
  },
];

/**
 * Execute a single experiment and inspect the provider response.
 * Preserve failed experiments so the remaining prompts can run.
 */
async function inspectResponse(experiment, client) {
  const { id, category, prompt } = experiment;

  console.log(`\n========== Experiment ${id} ==========\n`);
  console.log(`Category: ${category}`);
  console.log(`Prompt: ${prompt}\n`);

  // performance.now() measures elapsed time in milliseconds.
  const startTime = performance.now();

  try {
    const response = await generateResponse(prompt, client);

    const latencyMs = Number((performance.now() - startTime).toFixed(2));

    const choice = response?.choices?.[0];
    const message = choice?.message;
    const usage = response?.usage;

    if (!message || typeof message.content !== "string") {
      throw new Error("Invalid assistant response.");
    }

    console.log(`Model: ${response.model ?? "N/A"}`);
    console.log(`Assistant: ${message.content}`);
    console.log(`Finish Reason: ${choice.finish_reason ?? "N/A"}`);
    console.log(`Latency: ${latencyMs} ms`);

    // Inspect the original usage metadata before normalization.
    console.log("\n--- Raw Usage Metadata ---\n");

    console.dir(usage ?? null, {
      depth: null,
      colors: true,
    });

    return {
      id,
      category,
      status: "Success",
      input: usage?.prompt_tokens ?? null,
      output: usage?.completion_tokens ?? null,
      reasoning: usage?.completion_tokens_details?.reasoning_tokens ?? null,
      total: usage?.total_tokens ?? null,
      latencyMs,
      error: null,
    };
  } catch (error) {
    const latencyMs = Number((performance.now() - startTime).toFixed(2));

    const errorMessage = getErrorMessage(error);

    console.error(`Experiment ${id} failed: ${errorMessage}`);

    return {
      id,
      category,
      status: "Failed",
      input: null,
      output: null,
      reasoning: null,
      total: null,
      latencyMs,
      error: errorMessage,
    };
  }
}

/**
 * Run experiments sequentially using a shared SDK client.
 */
async function runExperiments() {
  validateEnvironment();

  const client = createGroqClient();
  const results = [];

  for (const experiment of experiments) {
    const result = await inspectResponse(experiment, client);

    results.push(result);
  }

  console.log("\n========== Experiment Summary ==========\n");

  console.table(results, [
    "id",
    "category",
    "status",
    "input",
    "output",
    "reasoning",
    "total",
    "latencyMs",
  ]);

  // Report partial failures after all experiments have completed.
  const failedExperiments = results.filter(
    (result) => result.status === "Failed",
  );

  if (failedExperiments.length > 0) {
    console.log("\n--- Failed Experiments ---\n");

    console.table(failedExperiments, ["id", "category", "error"]);

    process.exitCode = 1;
  }
}

try {
  await runExperiments();
} catch (error) {
  console.error(getErrorMessage(error));
  process.exitCode = 1;
}
