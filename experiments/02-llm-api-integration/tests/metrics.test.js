import test, { describe } from "node:test";
import assert from "node:assert/strict";

import {
  calculateProviderTime,
  calculateTokensPerSecond,
  toISOString,
  toMilliseconds,
} from "../utils/metrics.js";

describe("toMilliseconds", () => {
  test("converts seconds to milliseconds and rounds to two decimal places", () => {
    const milliseconds = toMilliseconds(0.325174679);

    assert.equal(milliseconds, 325.17);
  });

  test("preserves zero and rejects negative durations", () => {
    assert.equal(toMilliseconds(0), 0);
    assert.equal(toMilliseconds(-1), null);
  });
});

describe("calculateTokensPerSecond", () => {
  test("calculates generation throughput using completion time", () => {
    const throughput = calculateTokensPerSecond(1000, 1.2);

    assert.equal(throughput, 833.33);
  });

  test("returns zero when no output tokens are generated", () => {
    assert.equal(calculateTokensPerSecond(0, 2), 0);
  });

  test("returns null when completion time is zero", () => {
    assert.equal(calculateTokensPerSecond(100, 0), null);
  });
});

describe("calculateProviderTime", () => {
  test("combines queue and processing time in milliseconds", () => {
    const providerTime = calculateProviderTime(0.25, 0.75);

    assert.equal(providerTime, 1000);
  });

  test("returns null when queue time is unavailable", () => {
    assert.equal(calculateProviderTime(null, 0.75), null);
  });
});

describe("toISOString", () => {
  test("converts Unix timestamps in seconds to ISO 8601 strings", () => {
    assert.equal(toISOString(1704067200), "2024-01-01T00:00:00.000Z");

    // Zero represents the Unix epoch.
    assert.equal(toISOString(0), "1970-01-01T00:00:00.000Z");
  });

  test("returns null for invalid or out-of-range timestamps", () => {
    assert.equal(toISOString(NaN), null);
    assert.equal(toISOString(9e12), null);
  });
});
