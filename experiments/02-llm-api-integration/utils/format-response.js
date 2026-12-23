export function formatResponse(response) {
  const { model, choices, usage } = response;
  if (!Array.isArray(choices) || !choices.length) {
    throw new Error("Invalid LLM Response!");
  }

  const choice = choices[0];
  const message = choice?.message;
  const finishReason = choice?.finish_reason;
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
