import { generateResponse as generateRestResponse } from "./services/groq-rest.service.js";
import { generateResponse as generateSdkResponse } from "./services/groq-sdk.service.js";
import { createGroqClient } from "./config/groq.client.js";

import { formatResponse } from "./utils/format-response.js";
import { validateEnvironment } from "./config/env.js";
import { getErrorMessage } from "./utils/get-error-message.js";

try {
  const executionMode = process.argv[2] ?? "sdk";
  if (!["sdk", "rest"].includes(executionMode)) {
    throw new Error("Execution mode must be either rest or sdk");
  }

  validateEnvironment();
  console.log(`Execution Mode: ${executionMode.toUpperCase()}\n`);
  let response;
  const prompt = "Explain JavaScript closures in three short sentences.";

  if (executionMode === "sdk") {
    const groqClient = createGroqClient();
    response = await generateSdkResponse(prompt, groqClient);
  } else {
    response = await generateRestResponse(prompt);
  }

  formatResponse(response);
} catch (error) {
  console.error(getErrorMessage(error));
  process.exitCode = 1;
}
