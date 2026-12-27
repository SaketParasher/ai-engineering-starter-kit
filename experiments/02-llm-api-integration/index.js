import { validateEnvironment } from "./config/env.js";
import { createGroqClient } from "./config/groq.client.js";
import { getModelPricing } from "./config/model-pricing.js";

import { generateResponse as generateRestResponse } from "./services/groq-rest.service.js";
import { generateResponse as generateSdkResponse } from "./services/groq-sdk.service.js";

import { normalizeGroqResponse } from "./normalizers/groq.normalizer.js";

import { getErrorMessage } from "./utils/get-error-message.js";
import { formatResponse } from "./utils/format-response.js";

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

  // Exclude client initialization, normalization and formatting
  // from the measured LLM request duration.
  const requestStartTime = performance.now();

  const rawResponse =
    executionMode === "sdk"
      ? await generateSdkResponse(prompt, groqClient)
      : await generateRestResponse(prompt);

  const latencyMs = performance.now() - requestStartTime;

  // Look up pricing using the model returned by the provider.
  const pricing = getModelPricing(rawResponse?.model);

  const normalizedResponse = normalizeGroqResponse(rawResponse, {
    latencyMs,
    pricing,
  });

  const formattedResponse = formatResponse(normalizedResponse);

  console.log(formattedResponse);
} catch (error) {
  console.error(getErrorMessage(error));
  process.exitCode = 1;
}
