# Experiment 01 — Tokenization

Explore how Large Language Models (LLMs) represent text
using tokens and token IDs through practical JavaScript
examples.

This experiment uses `js-tiktoken` and runs locally
without requiring an API key or an LLM.

## Learning Objectives

- Understand tokens and tokenization.
- Explore the difference between words and tokens.
- Convert text into token IDs.
- Decode token IDs back into text.
- Inspect individual tokens.
- Compare different tokenizer encodings.
- Understand how whitespace, capitalization and
  different languages affect token counts.

## Prerequisites

- Node.js 22 or later recommended
- npm
- Basic JavaScript knowledge

## Installation

From the repository root:

```bash
cd experiments/01-tokenization
npm ci
```

## Run the Experiment

```bash
npm start
```

The application displays three tables:

1. Text Analysis
2. Individual Token Inspection
3. Tokenizer Comparison

## Project Structure

```text
01-tokenization/
├── src/
│   └── token-analyzer.js
├── tests/
│   └── token-analyzer.test.js
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

## Available Functions

### analyzeText(text, tokenizer)

Analyzes the supplied text and returns:

- Original text
- Character count (UTF-16 code units)
- Whitespace-separated word count
- Token count
- Token IDs
- Decoded text
- Round-trip validation result

### inspectTokens(text, tokenizer)

Returns individual token details, including the index,
token ID and decoded token representation.

### compareTokenizers(text, tokenizers)

Compares token counts across multiple tokenizer
encodings.

## Tokenizers Used

- `o200k_base`
- `cl100k_base`

## Example Results

| Input                           | o200k_base | cl100k_base |
| ------------------------------- | ---------: | ----------: |
| Hello World                     |          2 |           2 |
| JavaScript                      |          2 |           1 |
| FutureStacksEngineering         |          3 |           4 |
| मैं AI Engineering सीख रहा हूँ। |          7 |          21 |
| 🚀❤️                            |          3 |           6 |

These results were observed using the tokenizer
configurations in this experiment.

## Running Tests

```bash
npm test
```

The test suite uses the built-in Node.js test runner
and strict assertions.

It covers:

- Text analysis
- Empty strings and whitespace
- Unicode and emoji handling
- Input validation
- Individual token decoding
- Tokenizer comparisons
- Regression testing
- Mock tokenizer behaviour

## Important Observations

- A word can consist of multiple tokens.
- Capitalization can affect token counts.
- Whitespace can consume tokens.
- Different tokenizers may produce different results
  for the same input.
- Individual tokens may represent incomplete UTF-8
  sequences.
- Decoding the complete token sequence is important
  for accurate text reconstruction.

## Limitations

Token counts are specific to the selected encoding.

These encodings should not be assumed to represent
the exact token usage of every LLM or API provider.

Actual API usage can also include message formatting,
system instructions and other model-specific tokens.

## Resources

- [js-tiktoken on npm](https://www.npmjs.com/package/js-tiktoken)
- [OpenAI Tokenizer](https://platform.openai.com/tokenizer)
- [Node.js Test Runner](https://nodejs.org/api/test.html)
- [Node.js Assertions](https://nodejs.org/api/assert.html)
