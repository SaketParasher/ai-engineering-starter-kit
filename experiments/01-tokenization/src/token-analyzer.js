function validateText(text) {
  if (typeof text !== "string") {
    throw new TypeError("text must be non empty string!");
  }
}

function validateTokenizer(tokenizer) {
  if (
    typeof tokenizer?.encode !== "function" ||
    typeof tokenizer?.decode !== "function"
  ) {
    throw new TypeError("Please provide a valid tokenizer");
  }
}

function validateTokenizerCollection(tokenizers) {
  if (
    tokenizers == null ||
    tokenizers instanceof Array ||
    typeof tokenizers !== "object"
  ) {
    throw new Error("tokenizers must be an object with, tokenizer as value");
  }
  if (!Object.values(tokenizers).length) {
    throw new Error("At Least 1 Tokenizer is Required!");
  }

  if (Object.keys(tokenizers).includes("input")) {
    throw new Error("Tokenizers object can't contain input as key!");
  }
}

export function analyzeText(text, tokenizer) {
  validateText(text);
  validateTokenizer(tokenizer);
  const characterCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const tokenIds = tokenizer.encode(text);
  const tokenCount = tokenIds.length;
  const decodedText = tokenizer.decode(tokenIds);

  return {
    originalText: text,
    characterCount,
    wordCount,
    tokenCount,
    tokenIds,
    decodedText,
    isValid: text === decodedText,
  };
}

export function inspectTokens(text, tokenizer) {
  validateText(text);
  validateTokenizer(tokenizer);

  const tokenIds = tokenizer.encode(text);
  return tokenIds.map((tokenId, index) => ({
    index,
    tokenId,
    decodedToken: tokenizer.decode([tokenId]),
  }));
}

export function compareTokenizers(text, tokenizers) {
  validateText(text);
  validateTokenizerCollection(tokenizers);

  const comparisonMap = { input: text };

  for (const [tokenizerName, tokenizer] of Object.entries(tokenizers)) {
    validateTokenizer(tokenizer);
    comparisonMap[tokenizerName] = tokenizer.encode(text).length;
  }
  return comparisonMap;
}
