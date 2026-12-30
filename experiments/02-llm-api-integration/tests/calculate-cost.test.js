import test, { describe } from "node:test";
import assert from "node:assert/strict";

import {
  calculateRequestCost,
  calculateTokenCost,
} from "../utils/calculate-cost.js";

/**
 * Compare calculated decimal values while allowing
 * small floating-point representation differences.
 */
function assertApproximatelyEqual(actual, expected, tolerance = 1e-12) {
  assert.ok(
    Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    `Expected approximately ${expected}, received ${actual}`,
  );
}

describe("calculateTokenCost", () => {
  test("calculates the cost of one million tokens", () => {
    const cost = calculateTokenCost(1_000_000, 0.17);

    assertApproximatelyEqual(cost, 0.17);
  });

  test("calculates the cost of a small token quantity", () => {
    const cost = calculateTokenCost(80, 0.17);

    assertApproximatelyEqual(cost, 0.0000136);
  });

  test("returns zero for zero tokens or zero pricing", () => {
    assert.equal(calculateTokenCost(0, 0.17), 0);
    assert.equal(calculateTokenCost(1_000, 0), 0);
  });

  const invalidTokens = [-1, 1.5, "100"];

  for (const tokens of invalidTokens) {
    test(`rejects invalid token count ${JSON.stringify(tokens)}`, () => {
      assert.equal(calculateTokenCost(tokens, 0.17), null);
    });
  }

  const invalidPrices = [-0.17, Infinity, null];

  for (const price of invalidPrices) {
    test(`rejects invalid token pricing ${price}`, () => {
      assert.equal(calculateTokenCost(100, price), null);
    });
  }

  test("returns null when the calculation overflows", () => {
    const cost = calculateTokenCost(100, Number.MAX_VALUE);

    assert.equal(cost, null);
  });
});

describe("calculateRequestCost", () => {
  const pricing = {
    inputPerMillion: 0.17,
    outputPerMillion: 0.36,
  };

  test("calculates input, output and total request costs", () => {
    const usage = {
      inputTokens: 83,
      outputTokens: 112,
      reasoningTokens: 102,
    };

    const cost = calculateRequestCost(usage, pricing);

    assert.equal(cost.currency, "USD");

    assertApproximatelyEqual(cost.inputCost, 0.00001411);
    assertApproximatelyEqual(cost.outputCost, 0.00004032);
    assertApproximatelyEqual(cost.totalCost, 0.00005443);
  });

  test("does not double-count reasoning tokens", () => {
    const usage = {
      inputTokens: 100,
      outputTokens: 200,
    };

    const withReasoning = calculateRequestCost(
      { ...usage, reasoningTokens: 150 },
      pricing,
    );

    const withoutReasoning = calculateRequestCost(
      { ...usage, reasoningTokens: 0 },
      pricing,
    );

    assert.deepEqual(withReasoning, withoutReasoning);
  });

  test("preserves available costs when pricing is incomplete", () => {
    const usage = {
      inputTokens: 100,
      outputTokens: 200,
    };

    const partialPricing = {
      inputPerMillion: 0.17,
    };

    const cost = calculateRequestCost(usage, partialPricing);

    assert.equal(cost.currency, "USD");
    assertApproximatelyEqual(cost.inputCost, 0.000017);
    assert.equal(cost.outputCost, null);
    assert.equal(cost.totalCost, null);
  });

  test("distinguishes zero token usage from missing usage", () => {
    const zeroUsage = calculateRequestCost(
      { inputTokens: 0, outputTokens: 0 },
      pricing,
    );

    const missingUsage = calculateRequestCost(null, pricing);

    assert.equal(zeroUsage.totalCost, 0);
    assert.equal(missingUsage.totalCost, null);
  });

  test("does not modify the original usage or pricing objects", () => {
    const usage = {
      inputTokens: 83,
      outputTokens: 112,
      reasoningTokens: 102,
    };

    const usageClone = structuredClone(usage);
    const pricingClone = structuredClone(pricing);

    calculateRequestCost(usage, pricing);

    assert.deepEqual(usage, usageClone);
    assert.deepEqual(pricing, pricingClone);
  });
});
