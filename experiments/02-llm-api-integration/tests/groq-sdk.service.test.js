import test from "node:test";
import assert from "node:assert/strict";

import { generateResponse } from "../services/groq-sdk.service.js";

// Provide only the SDK method the service calls. Each test owns its call history.
function createMockClient(create) {
  return { chat: { completions: { create } } };
}

test("returns the original SDK response after one call", async (t) => {
  const response = {
    choices: [{ message: { role: "assistant", content: "Hello!" } }],
  };
  const create = t.mock.fn(async () => response);
  const result = await generateResponse("Hi", createMockClient(create));

  assert.strictEqual(result, response);
  assert.equal(create.mock.callCount(), 1);
});

test("sends the configured model and a single user message", async (t) => {
  const originalModel = process.env.GROQ_MODEL;
  // Restore the environment even if a later assertion fails.
  t.after(() => {
    if (originalModel === undefined) {
      delete process.env.GROQ_MODEL;
    } else {
      process.env.GROQ_MODEL = originalModel;
    }
  });
  process.env.GROQ_MODEL = "mock-model";

  const create = t.mock.fn(async () => ({}));
  const prompt = "Explain machine learning.";
  await generateResponse(prompt, createMockClient(create));

  assert.equal(create.mock.callCount(), 1);
  assert.deepEqual(create.mock.calls[0].arguments[0], {
    model: "mock-model",
    messages: [{ role: "user", content: prompt }],
  });
});

for (const [label, prompt] of [["an empty", ""], ["a whitespace-only", "  "], ["a null", null]]) {
  test(`rejects ${label} prompt before calling the SDK`, async (t) => {
    const create = t.mock.fn();
    const client = createMockClient(create);

    await assert.rejects(() => generateResponse(prompt, client), TypeError);
    assert.equal(create.mock.callCount(), 0);
  });
}

test("propagates the original SDK error without wrapping it", async (t) => {
  const sdkError = new Error("Simulated SDK failure");
  const create = t.mock.fn(async () => {
    throw sdkError;
  });
  const client = createMockClient(create);

  // Comparing by identity catches a replacement error with the same message.
  await assert.rejects(() => generateResponse("Hi", client), (error) => error === sdkError);
  assert.equal(create.mock.callCount(), 1);
});

test("preserves surrounding spaces in a valid prompt", async (t) => {
  const create = t.mock.fn(async () => ({}));
  const prompt = "   Explain AI   ";
  await generateResponse(prompt, createMockClient(create));

  assert.equal(create.mock.calls[0].arguments[0].messages[0].content, prompt);
});
