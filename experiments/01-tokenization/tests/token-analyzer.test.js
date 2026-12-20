import test, { describe } from "node:test";
import assert from "node:assert/strict";
import { getEncoding } from "js-tiktoken";

import {
  analyzeText,
  compareTokenizers,
  inspectTokens,
} from "../src/token-analyzer.js";

const o200kTokenizer = getEncoding("o200k_base");
const cl100kTokenizer = getEncoding("cl100k_base");

describe("analyzeText function test cases", () => {
  test("	2 words, 2 tokens with o200k", () => {
    const input = "Hello World";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.wordCount, 2);
    assert.equal(result.tokenCount, 2);
    assert.ok(Array.isArray(result.tokenIds));
    assert.equal(result.tokenIds.length, 2);
  });
  test("Zero words, zero tokens, empty token IDs", () => {
    const input = "";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.wordCount, 0);
    assert.equal(result.tokenCount, 0);
    assert.deepEqual(result.tokenIds, []);
  });
  test("Zero words, original whitespace preserved", () => {
    const input = " ";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.wordCount, 0);
    assert.equal(result.decodedText, input);
    assert.ok(result.tokenCount > 0);
  });
  test("Numeric word count 2", () => {
    const input = "Hello     World";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.wordCount, 2);
  });
  test("Word count 2", () => {
    const input = "Hello\nWorld";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.wordCount, 2);
  });
  test("Successful round-trip", () => {
    const input = "मैं आर्टिफिशियल इंटेलिजेंस सीख रहा हूँ।";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.decodedText, input);
    assert.equal(result.isValid, true);
  });
  test("Successful round-trip", () => {
    const input = "🚀❤️";
    const result = analyzeText(input, o200kTokenizer);

    assert.equal(result.decodedText, input);
    assert.equal(result.isValid, true);
  });
  test("123, null, undefined", () => {
    const input = 123;
    const input1 = null;
    const input2 = undefined;

    assert.throws(() => analyzeText(input, o200kTokenizer), TypeError);
    assert.throws(() => analyzeText(input1, o200kTokenizer), TypeError);
    assert.throws(() => analyzeText(input2, o200kTokenizer), TypeError);
  });
  test("Missing tokenizer", () => {
    const input = "🚀❤️";
    assert.throws(() => analyzeText(input), TypeError);
  });
  test("Invalid tokenizer object", () => {
    const input = "🚀❤️";
    assert.throws(
      () => analyzeText(input, { name: "Invalid Tokenizer" }),
      TypeError,
    );
  });
});

describe("inspectTokens function test cases", () => {
  test("Hello returns one token with decoded value Hello", () => {
    const input = "Hello";
    const result = inspectTokens(input, o200kTokenizer);
    assert.equal(result.length, 1);
    assert.equal(result[0].decodedToken, input);
  });

  test("Empty string returns []", () => {
    const input = "";
    const result = inspectTokens(input, o200kTokenizer);
    assert.deepEqual(result, []);
  });

  test("'I am learning JavaScript' returns 5 token objects with o200k", () => {
    const input = "I am learning JavaScript";
    const result = inspectTokens(input, o200kTokenizer);
    assert.equal(result.length, 5);
  });

  test("Token indexes start from zero and increment correctly", () => {
    const input = "I am learning JavaScript";
    const result = inspectTokens(input, o200kTokenizer);
    assert.equal(result.length, 5);
    result.forEach((item, index) => {
      assert.equal(item.index, index);
    });
  });

  test("Leading spaces are preserved in decoded tokens", () => {
    const input = " Hello";
    const result = inspectTokens(input, o200kTokenizer);
    assert.equal(result[0].decodedToken, input);
  });

  test("Invalid input throws TypeError", () => {
    const input = 123;
    assert.throws(() => inspectTokens(input, o200kTokenizer), TypeError);
  });
});

describe("compareTokenizers function unit test cases", () => {
  test("Both tokenizer counts returned", () => {
    const input = "JavaScript";
    const tokenizers = {
      o200k_base: o200kTokenizer,
      cl100k_base: cl100kTokenizer,
    };
    const result = compareTokenizers(input, tokenizers);
    assert.deepEqual(result, {
      input: "JavaScript",
      o200k_base: 2,
      cl100k_base: 1,
    });
  });

  test("Empty string returns zero counts", () => {
    const input = "";
    const tokenizers = {
      o200k_base: o200kTokenizer,
      cl100k_base: cl100kTokenizer,
    };
    const result = compareTokenizers(input, tokenizers);
    assert.equal(result.o200k_base, 0);
    assert.equal(result.cl100k_base, 0);
  });

  test("Single tokenizer supported", () => {
    const input = "FutureStacksEngineering";
    const tokenizers = {
      o200k_base: o200kTokenizer,
    };
    const result = compareTokenizers(input, tokenizers);
    assert.equal(result.o200k_base, 3);
  });

  test("Empty collection throws error", () => {
    const input = "";
    const tokenizers = {};
    assert.throws(() => compareTokenizers(input, tokenizers), Error);
  });

  test("null collection throws error", () => {
    const input = "";
    const tokenizers = null;
    assert.throws(() => compareTokenizers(input, tokenizers), TypeError);
  });

  test("Array collection throws error", () => {
    const input = "";
    const tokenizers = [];
    assert.throws(() => compareTokenizers(input, tokenizers), TypeError);
  });

  test("Invalid tokenizer entry throws TypeError", () => {
    const input = "";
    const tokenizers = "invalid";
    assert.throws(() => compareTokenizers(input, tokenizers), TypeError);
  });

  test("Reserved input property rejected", () => {
    const input = "";
    const tokenizers = { input: o200kTokenizer };
    assert.throws(() => compareTokenizers(input, tokenizers), Error);
  });
});

describe("mock tokenizer test", () => {
  test("analyzeText with mock tokenizer", () => {
    const mockTokenizer = {
      encode() {
        return [101, 102];
      },

      decode() {
        return "invalid text";
      },
    };
    const result = analyzeText("Hello World", mockTokenizer);
    assert.equal(result.isValid, false);
    assert.equal(result.tokenCount, 2);
    assert.deepEqual(result.tokenIds, [101, 102]);
    assert.equal(result.decodedText, "invalid text");
  });
});
