import test, { describe } from "node:test";
import assert from "node:assert/strict";

import { getModelPricing } from "../config/model-pricing.js";

describe("getModelPricing", () => {
  const supportedModels = [
    {
      model: "openai/gpt-oss-20b",
      expected: {
        inputPerMillion: 0.17,
        outputPerMillion: 0.36,
      },
    },
    {
      model: "openai/gpt-oss-120b",
      expected: {
        inputPerMillion: 0.33,
        outputPerMillion: 0.71,
      },
    },
  ];

  for (const { model, expected } of supportedModels) {
    test(`returns configured pricing for ${model}`, () => {
      assert.deepEqual(getModelPricing(model), expected);
    });
  }

  test("ignores surrounding whitespace in model identifiers", () => {
    const pricing = getModelPricing("  openai/gpt-oss-20b  ");

    assert.deepEqual(pricing, {
      inputPerMillion: 0.17,
      outputPerMillion: 0.36,
    });
  });

  test("returns null for unknown or invalid model identifiers", () => {
    assert.equal(getModelPricing("unknown-model"), null);
    assert.equal(getModelPricing(null), null);
    assert.equal(getModelPricing(""), null);
  });

  test("ignores inherited object properties", () => {
    assert.equal(getModelPricing("constructor"), null);
    assert.equal(getModelPricing("toString"), null);
  });

  test("returns an immutable pricing object", () => {
    const pricing = getModelPricing("openai/gpt-oss-20b");

    assert.ok(pricing);
    assert.ok(Object.isFrozen(pricing));
  });
});
