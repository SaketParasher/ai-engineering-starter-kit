import test, { describe } from "node:test";
import assert from "node:assert/strict";

import { formatResponse } from "../utils/format-response.js";

/**
 * Create a fresh normalized response for each formatter test.
 */
function createNormalizedResponse() {
  return {
    provider: "groq",
    providerResponseId: "mock-response-001",
    model: "openai/gpt-oss-20b",
    role: "assistant",
    content: "Hello from AI!",
    finishReason: "stop",
    createdAt: "2024-01-01T00:00:00.000Z",

    usage: {
      inputTokens: 12500,
      outputTokens: 200,
      reasoningTokens: 100,
      totalTokens: 12700,
    },

    performance: {
      queueTimeMs: 100,
      promptTimeMs: 50,
      completionTimeMs: 200,
      totalTimeMs: 250,
      providerTimeWithQueueMs: 350,
      tokensPerSecond: 1000,
      latencyMs: 1500.75,
    },

    estimatedCost: {
      currency: "USD",
      inputCost: 0.002125,
      outputCost: 0.000072,
      totalCost: 0.002197,
    },
  };
}

describe("formatResponse", () => {
  test("returns a string containing all report sections", () => {
    const response = createNormalizedResponse();

    const output = formatResponse(response);

    assert.equal(typeof output, "string");

    assert.ok(output.includes("AI RESPONSE"));
    assert.ok(output.includes("ASSISTANT"));
    assert.ok(output.includes("TOKEN USAGE"));
    assert.ok(output.includes("PERFORMANCE"));
    assert.ok(output.includes("ESTIMATED COST (USD)"));
    assert.ok(output.includes("Hello from AI!"));
  });

  test("formats token counts, performance metrics and USD costs", () => {
    const response = createNormalizedResponse();

    const output = formatResponse(response);

    assert.match(output, /Input Tokens\s*:\s*12,500$/m);

    assert.match(output, /Request Latency\s*:\s*1,500\.75 ms$/m);

    assert.match(output, /Generation Speed\s*:\s*1,000\.00 tokens\/sec$/m);

    assert.match(output, /Total Cost\s*:\s*\$0\.00219700$/m);
  });

  test("distinguishes missing values from valid zero measurements", () => {
    const response = createNormalizedResponse();

    response.content = null;
    response.finishReason = "tool_calls";

    response.usage.outputTokens = 0;
    response.usage.reasoningTokens = null;
    response.performance.queueTimeMs = 0;
    response.estimatedCost.totalCost = null;

    const output = formatResponse(response);

    assert.ok(output.includes("[No assistant text available]"));

    assert.match(output, /Output Tokens\s*:\s*0$/m);
    assert.match(output, /Reasoning Tokens\s*:\s*N\/A$/m);
    assert.match(output, /Queue Time\s*:\s*0\.00 ms$/m);
    assert.match(output, /Total Cost\s*:\s*N\/A$/m);
  });

  test("keeps formatted output independent across multiple calls", () => {
    const first = createNormalizedResponse();
    const second = createNormalizedResponse();

    first.content = "First assistant response";
    second.content = "Second assistant response";

    const firstOutput = formatResponse(first);
    const secondOutput = formatResponse(second);

    assert.match(firstOutput, /First assistant response/);
    assert.match(secondOutput, /Second assistant response/);

    // Regression check for shared output between function calls.
    assert.doesNotMatch(secondOutput, /First assistant response/);
  });
});
