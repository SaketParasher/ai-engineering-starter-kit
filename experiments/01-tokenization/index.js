import { getEncoding } from "js-tiktoken";
import {
  analyzeText,
  compareTokenizers,
  inspectTokens,
} from "./src/token-analyzer.js";

const o200kTokenizer = getEncoding("o200k_base");
const cl100kTokenizer = getEncoding("cl100k_base");
const tokenizers = {
  o200k_base: o200kTokenizer,
  cl100k_base: cl100kTokenizer,
};

const inputs = [
  "Hello",
  "Hello World",
  "JavaScript",
  "javascript",
  "FutureStacksEngineering",
  "I am learning Artificial Intelligence.",
  "मैं आर्टिफिशियल इंटेलिजेंस सीख रहा हूँ।",
  "Mai Artificial Intelligence sikh raha hu.",
  "Hello     World",
  "🚀❤️",
  "const sum = (a, b) => a + b;",
];

const analysisResults = inputs.map((input) =>
  analyzeText(input, o200kTokenizer),
);
console.log("\n--- Text Analysis ---\n");
console.table(analysisResults, [
  "originalText",
  "characterCount",
  "wordCount",
  "tokenCount",
  "isValid",
]);

const sampleText = "I am learning JavaScript";
const tokenDetails = inspectTokens(sampleText, o200kTokenizer);
console.log("\n--- Individual Token Inspection ---\n");
console.table(tokenDetails);

const comparisonInputs = [
  "Hello World",
  "JavaScript",
  "FutureStacksEngineering",
  "मैं AI Engineering सीख रहा हूँ।",
  "🚀❤️",
];

const tokenizerComparison = comparisonInputs.map((input) =>
  compareTokenizers(input, tokenizers),
);

console.log("\n--- Tokenizer Comparison ---\n");
console.table(tokenizerComparison);
