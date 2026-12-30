import test, { describe } from "node:test";
import assert from "node:assert/strict";

import { normalizeGroqResponse } from "../normalizers/groq.normalizer.js";

const options = {
  latencyMs: 450.75,
  pricing: {
    inputPerMillion: 0.17,
    outputPerMillion: 0.36,
  },
};

/**
 * Compare calculated costs while allowing small
 * floating-point representation differences.
 */
function assertApproximatelyEqual(actual, expected, tolerance = 1e-12) {
  assert.ok(
    Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `Expected approximately ${expected}, received ${actual}`,
  );
}

/**
 * Create a fresh provider response for each test
 * to prevent shared mutable state.
 */
function createMockGroqResponse() {
  return {
    id: "chatcmpl-mock-001",
    object: "chat.completion",
    created: 1704067200,
    model: "openai/gpt-oss-20b",

    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: "Hello from Groq!",
        },
        finish_reason: "stop",
      },
    ],

    usage: {
      prompt_tokens: 100,
      completion_tokens: 200,
      total_tokens: 300,

      completion_tokens_details: {
        reasoning_tokens: 150,
      },

      queue_time: 0.1,
      prompt_time: 0.05,
      completion_time: 0.2,
      total_time: 0.25,
    },
  };
}

describe("normalizeGroqResponse", () => {
  test("normalizes response metadata, usage, metrics and costs", () => {
    const response = createMockGroqResponse();

    const result = normalizeGroqResponse(response, options);

    // Response metadata.
    assert.equal(result.provider, "groq");
    assert.equal(result.providerResponseId, "chatcmpl-mock-001");
    assert.equal(result.model, "openai/gpt-oss-20b");
    assert.equal(result.role, "assistant");
    assert.equal(result.content, "Hello from Groq!");
    assert.equal(result.finishReason, "stop");
    assert.equal(result.createdAt, "2024-01-01T00:00:00.000Z");

    // Token usage.
    assert.deepEqual(result.usage, {
      inputTokens: 100,
      outputTokens: 200,
      reasoningTokens: 150,
      totalTokens: 300,
    });

    // Provider and application performance metrics.
    assert.deepEqual(result.performance, {
      queueTimeMs: 100,
      promptTimeMs: 50,
      completionTimeMs: 200,
      totalTimeMs: 250,
      providerTimeWithQueueMs: 350,
      tokensPerSecond: 1000,
      latencyMs: 450.75,
    });

    // Estimated request costs.
    const { estimatedCost } = result;

    assert.equal(estimatedCost.currency, "USD");

    assertApproximatelyEqual(estimatedCost.inputCost, 0.000017);
    assertApproximatelyEqual(estimatedCost.outputCost, 0.000072);
    assertApproximatelyEqual(estimatedCost.totalCost, 0.000089);
  });

  test("preserves assistant content and latency when usage is missing", () => {
    const response = createMockGroqResponse();

    delete response.usage;

    const result = normalizeGroqResponse(response, options);

    assert.equal(result.content, "Hello from Groq!");

    assert.deepEqual(result.usage, {
      inputTokens: null,
      outputTokens: null,
      reasoningTokens: null,
      totalTokens: null,
    });

    assert.deepEqual(result.performance, {
      queueTimeMs: null,
      promptTimeMs: null,
      completionTimeMs: null,
      totalTimeMs: null,
      providerTimeWithQueueMs: null,
      tokensPerSecond: null,
      latencyMs: 450.75,
    });

    assert.deepEqual(result.estimatedCost, {
      currency: "USD",
      inputCost: null,
      outputCost: null,
      totalCost: null,
    });
  });

  test("preserves explicitly reported zero reasoning tokens", () => {
    const response = createMockGroqResponse();

    response.usage.completion_tokens_details.reasoning_tokens = 0;

    const result = normalizeGroqResponse(response, options);

    assert.equal(result.usage.reasoningTokens, 0);
  });

  test("handles missing latency and pricing options", () => {
    const response = createMockGroqResponse();

    const result = normalizeGroqResponse(response);

    assert.equal(result.performance.latencyMs, null);
    assert.equal(result.estimatedCost.totalCost, null);
    assert.equal(result.usage.totalTokens, 300);
  });

  test("rejects missing assistant text for a normal completion", () => {
    const response = createMockGroqResponse();

    response.choices[0].message.content = null;

    assert.throws(
      () => normalizeGroqResponse(response, options),
      /missing assistant text/,
    );
  });

  // Token limits and tool requests can produce no visible text.
  for (const finishReason of ["length", "tool_calls"]) {
    test(`allows missing assistant text when finish reason is ${finishReason}`, () => {
      const response = createMockGroqResponse();

      response.choices[0].message.content = null;
      response.choices[0].finish_reason = finishReason;

      const result = normalizeGroqResponse(response, options);

      assert.equal(result.content, null);
      assert.equal(result.finishReason, finishReason);
    });
  }

  test("rejects invalid response objects and empty choices", () => {
    assert.throws(() => normalizeGroqResponse(null), TypeError);

    assert.throws(() => normalizeGroqResponse({ choices: [] }), /valid choice/);
  });
});
