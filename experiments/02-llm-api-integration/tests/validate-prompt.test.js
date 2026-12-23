import test from "node:test";
import assert from "node:assert/strict";

import { validatePrompt } from "../utils/validate-prompt.js";

const validCases = [
  ["plain text", "Hello"],
  ["text with surrounding spaces", "  Hello  "],
  ["multilingual text", "मैं AI सीख रहा हूँ"],
];

for (const [label, prompt] of validCases) {
  test(`accepts ${label}`, () => {
    assert.doesNotThrow(() => validatePrompt(prompt));
  });
}

const invalidCases = [
  ["an empty string", ""],
  ["spaces only", "   "],
  ["a newline and tab", "\n\t"],
  ["null", null],
  ["undefined", undefined],
  ["a number", 123],
  ["an object", {}],
  ["an array", []],
];

for (const [label, prompt] of invalidCases) {
  test(`rejects ${label} with a prompt validation error`, () => {
    assert.throws(() => validatePrompt(prompt), {
      name: "TypeError",
      message: "Prompt must be a non-empty string.",
    });
  });
}
