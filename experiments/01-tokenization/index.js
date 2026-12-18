import { getEncoding } from "js-tiktoken";

const o200kTokenizer = getEncoding("o200k_base");
const cl100kTokenizer = getEncoding("cl100k_base");

function analyzeText(text = "") {
  const characterCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const tokenIds = o200kTokenizer.encode(text);
  const tokenCount = tokenIds.length;
  const decodedText = o200kTokenizer.decode(tokenIds);

  return {
    originalText: text,
    characterCount,
    wordCount,
    tokenCount: tokenCount,
    tokenIds: tokenIds,
    decodedText: decodedText,
    isValid: text === decodedText,
  };
}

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

const mappedInputs = inputs.map((input) => analyzeText(input));
console.table(mappedInputs, [
  "originalText",
  "characterCount",
  "wordCount",
  "tokenCount",
  "isValid",
]);

const sampleText = "I am learning JavaScript";
const encodedTokenIds = analyzeText(sampleText).tokenIds;
const tokenDetails = encodedTokenIds.map((tokenId) => {
  return {
    tokenId,
    decodedToken: o200kTokenizer.decode([tokenId]),
  };
});
console.table(tokenDetails);

const comparisonInputs = [
  "Hello World",
  "JavaScript",
  "FutureStacksEngineering",
  "मैं AI Engineering सीख रहा हूँ।",
  "🚀❤️",
];

const tokenizerComparison = comparisonInputs.map((input) => {
  return {
    input,
    o200k_base: o200kTokenizer.encode(input).length,
    cl100k_base: cl100kTokenizer.encode(input).length,
  };
});

console.table(tokenizerComparison);
