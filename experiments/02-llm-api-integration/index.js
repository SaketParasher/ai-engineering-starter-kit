function validateEnvironment() {
  const requiredVariables = ["GROQ_API_KEY", "GROQ_MODEL", "GROQ_API_ORIGIN"];
  for (const variable of requiredVariables) {
    if (!process.env[variable]?.trim()) {
      throw new Error(`${variable} is missing in environment variables`);
    }
  }
}

function formatResponse(response) {
  const { model, choices, usage } = response;
  if (!Array.isArray(choices) || !choices.length) {
    throw new Error("Invalid LLM Response!");
  }

  const choice = choices[0];
  const message = choice?.message;
  const finishReason = choices[0]?.finish_reason;
  if (!message?.role) {
    throw new Error("Role is missing in LLM Response!");
  }

  if (typeof message.content !== "string" || !message.content.trim()) {
    throw new Error("Empty Message Response from LLM!");
  }

  console.log("--- AI Response ---\n");
  console.log(`Model : ${model}`);
  console.log(`Assistant: \n ${message.content}`);

  console.log(`Finish Reason : ${finishReason}\n`);

  console.log("----- Token Usages -------");
  console.log(`Input Token: ${usage?.prompt_tokens ?? "N/A"}`);
  console.log(`Output Tokens: ${usage?.completion_tokens ?? "N/A"}`);
  console.log(`Total Tokens: ${usage?.total_tokens ?? "N/A"}`);
}

async function generateResponse(prompt) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new Error("Prompt can't be empty to get a response from llm!");
  }

  const requestBody = JSON.stringify({
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    model: process.env.GROQ_MODEL,
  });

  const response = await fetch(
    `${process.env.GROQ_API_ORIGIN}/openai/v1/chat/completions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: requestBody,
    },
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      `Groq API Error (${response.status}): ${
        data?.error?.message ?? "Request failed"
      }`,
    );
  }
  return data;
}

try {
  validateEnvironment();

  const response = await generateResponse("What are closures in JavaScript?");

  formatResponse(response);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
