/**
 * Models included in the comparison experiment.
 */
export const MODELS = Object.freeze([
  Object.freeze({
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B",
  }),

  Object.freeze({
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
  }),
]);

/**
 * Keep evaluation criteria separate from model input.
 * They are used to assess the generated responses.
 */
export const EVALUATION_PROMPTS = Object.freeze([
  Object.freeze({
    id: "factual",
    category: "Factual Accuracy",

    prompt: "What is the capital of Australia? " + "Return only the city name.",

    evaluationCriteria: Object.freeze([
      "The answer is Canberra.",
      "No additional explanation is included.",
    ]),
  }),

  Object.freeze({
    id: "reasoning",
    category: "Mathematical Reasoning",

    prompt:
      "A shopkeeper buys 80 products at ₹250 each and sells " +
      "them at ₹325 each. Calculate the total profit and " +
      "profit percentage. Return only the final answers.",

    evaluationCriteria: Object.freeze([
      "Total profit is ₹6,000.",
      "Profit percentage is 30%.",
      "Only the final answers are returned.",
    ]),
  }),

  Object.freeze({
    id: "explanation",
    category: "Technical Explanation",

    prompt:
      "Explain the JavaScript event loop in exactly three " +
      "sentences for a beginner. Do not include code.",

    evaluationCriteria: Object.freeze([
      "The explanation is technically correct.",
      "Exactly three sentences are provided.",
      "The language is beginner-friendly.",
      "No code is included.",
    ]),
  }),

  Object.freeze({
    id: "code-generation",
    category: "Code Generation",

    prompt:
      "Write a JavaScript function named removeDuplicates " +
      "that removes duplicate numbers from an array while " +
      "preserving their original order. " +
      "Return only the JavaScript function.",

    evaluationCriteria: Object.freeze([
      "A function named removeDuplicates is provided.",
      "Duplicate numbers are removed.",
      "Original element order is preserved.",
      "Input [3, 1, 3, 2, 1, 5] produces [3, 1, 2, 5].",
      "Only the requested function is returned.",
    ]),
  }),

  Object.freeze({
    id: "debugging",
    category: "Debugging",

    prompt: `Identify the bug in this JavaScript function and
return the corrected function with a one-sentence explanation.

function calculateTotal(items) {
  let total = 0;

  items.forEach((item) => {
    total + item.price;
  });

  return total;
}`,

    evaluationCriteria: Object.freeze([
      "The missing assignment is identified.",
      "The accumulation logic is corrected.",
      "A one-sentence explanation is provided.",
    ]),
  }),

  Object.freeze({
    id: "instructions",
    category: "Instruction Following",

    prompt: `Return a valid JSON object containing information about JavaScript.

Required properties:
name, type, useCases

The useCases property must contain exactly three strings.

Do not include Markdown, code fences or additional text.`,

    evaluationCriteria: Object.freeze([
      "The response contains valid JSON.",
      "The object contains name, type and useCases.",
      "The useCases property contains exactly three strings.",
      "No Markdown or additional text is included.",
    ]),
  }),
]);

/**
 * Shared settings for controlled model comparison.
 * Warm-up requests are excluded from measured results.
 */
export const BENCHMARK_CONFIG = Object.freeze({
  repetitions: 3,
  warmupRequestsPerModel: 1,
  requestDelayMs: 7000,
  maxCompletionTokens: 512,
});
