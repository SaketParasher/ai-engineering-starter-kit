import test from "node:test";
import assert from "node:assert/strict";
import Groq from "groq-sdk";

import { getErrorMessage } from "../utils/get-error-message.js";

const fallback = "An unexpected error occurred.";

// Use real SDK error classes so the tests exercise the instanceof checks.
const httpCases = [
  [401, Groq.AuthenticationError, "Invalid Groq API credentials."],
  [400, Groq.BadRequestError, "Invalid request. Check your request parameters."],
  [403, Groq.PermissionDeniedError, "You do not have permission to access this resource."],
  [404, Groq.NotFoundError, "Requested model or resource was not found."],
  [422, Groq.UnprocessableEntityError, "The request could not be processed."],
  [429, Groq.RateLimitError, "Rate limit exceeded. Please try again later."],
  [500, Groq.InternalServerError, "Groq is experiencing a server error."],
  [418, Groq.APIError, "Groq API request failed."],
];

for (const [status, ErrorClass, expected] of httpCases) {
  test(`maps ${ErrorClass.name} (HTTP ${status}) to a friendly message`, () => {
    const error = new ErrorClass(status, {}, "Simulated API failure", new Headers());
    assert.equal(getErrorMessage(error), expected);
  });
}

test("distinguishes a timeout from a general connection failure", () => {
  const error = new Groq.APIConnectionTimeoutError();
  assert.equal(getErrorMessage(error), "The request timed out.");
});

test("reports a connection failure", () => {
  const error = new Groq.APIConnectionError({});
  assert.equal(getErrorMessage(error), "Unable to connect to Groq API.");
});

test("preserves a configuration error message", () => {
  assert.equal(getErrorMessage(new Error("Invalid configuration")), "Invalid configuration");
});

test("preserves a prompt validation message", () => {
  assert.equal(getErrorMessage(new TypeError("Invalid prompt")), "Invalid prompt");
});

// Pass the value a catch block would receive directly to the formatter.
const fallbackCases = [
  ["an error without a message", new Error()],
  ["a whitespace-only error message", new Error("   ")],
  ["null", null],
  ["undefined", undefined],
  ["a string", "Something failed"],
  ["an empty object", {}],
  ["a number", 123],
  ["a plain object with a message", { message: "Failure" }],
];

for (const [label, value] of fallbackCases) {
  test(`returns the fallback for ${label}`, () => {
    assert.equal(getErrorMessage(value), fallback);
  });
}
