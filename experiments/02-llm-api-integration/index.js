import { validateEnvironment } from "./config/env.js";
import { createGroqClient } from "./config/groq.client.js";
import { getModelPricing } from "./config/model-pricing.js";

import { generateResponse as generateRestResponse } from "./services/groq-rest.service.js";
import { generateResponse as generateSdkResponse } from "./services/groq-sdk.service.js";

import { normalizeGroqResponse } from "./normalizers/groq.normalizer.js";
import { getErrorMessage } from "./utils/get-error-message.js";

try {
  const executionMode = process.argv[2] ?? "sdk";

  if (!["sdk", "rest"].includes(executionMode)) {
    throw new Error("Execution mode must be either rest or sdk.");
  }

  validateEnvironment();

  const prompt = "Explain JavaScript closures in three short sentences.";

  console.log(`Execution Mode: ${executionMode.toUpperCase()}\n`);

  // Initialize the SDK client only when SDK mode is selected.
  const groqClient = executionMode === "sdk" ? createGroqClient() : null;

  // Measure the service call without including client initialization,
  // response normalization or console formatting.
  const requestStartTime = performance.now();

  const rawResponse =
    executionMode === "sdk"
      ? await generateSdkResponse(prompt, groqClient)
      : await generateRestResponse(prompt);

  const latencyMs = performance.now() - requestStartTime;

  // Use the model identifier returned by the provider.
  const pricing = getModelPricing(rawResponse?.model);

  const normalizedResponse = normalizeGroqResponse(rawResponse, {
    latencyMs,
    pricing,
  });

  console.dir(normalizedResponse, {
    depth: null,
    colors: true,
  });
} catch (error) {
  console.error(getErrorMessage(error));
  process.exitCode = 1;
}
