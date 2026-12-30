# AI Engineering Starter Kit

### Learn AI Engineering through practical experiments with JavaScript and Node.js.

The **AI Engineering Starter Kit** is a collection of hands-on experiments that introduce the fundamentals of building applications powered by Large Language Models (LLMs).

Starting with tokenization, the repository gradually introduces API integration, SDKs, error handling, response normalization, performance measurement, cost estimation and model evaluation.

This repository accompanies the **Future Stacks AI Engineering Starter Kit** learning guide.

## Who is this for?

- JavaScript and Node.js developers exploring AI Engineering.
- Full-stack developers building their first AI-powered application.
- Beginners who want to understand how LLM integrations work.
- Developers interested in measuring and testing AI application behavior.

No prior machine learning experience is required.

## What you will learn

- How text is converted into tokens.
- How different tokenizers process the same input.
- How applications communicate with LLM providers.
- How REST APIs and SDKs differ.
- How to handle authentication failures, rate limits and timeouts.
- How automatic retries affect request execution.
- How to normalize provider-specific responses.
- How to measure latency and generation throughput.
- How to estimate token-based API costs.
- How to compare models using repeatable experiments.
- How to test AI integration logic without making live API calls.

## Prerequisites

- Node.js 24 recommended.
- npm.
- Git.
- Basic JavaScript knowledge.
- Familiarity with promises and async/await.
- Basic understanding of HTTP and REST APIs.

A Groq API key is required only for live inference experiments.

## Getting started

Clone the repository.

```bash
git clone https://github.com/SaketParasher/ai-engineering-starter-kit.git
```

```bash
cd ai-engineering-starter-kit
```

Each experiment directory has its own dependencies and installation instructions.

Start with the tokenization experiment.

```bash
cd experiments/01-tokenization
npm ci
npm start
```

Run its automated tests.

```bash
npm test
```

## Learning roadmap

The labs are designed to be completed in sequence.

| Lab | Topic                                                                                                                                     | Main concepts                                                                 |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 01  | [Tokenization](./experiments/01-tokenization/)                                                                                            | Encoding, decoding, token IDs and tokenizer comparison                        |
| 02  | [Groq REST API](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-02-groq-rest-api/experiments/02-llm-api-integration) | Native Fetch, authentication, request payloads and API responses              |
| 03  | [Groq SDK](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-03-groq-sdk/experiments/02-llm-api-integration)           | SDK integration, error handling, retries, timeouts and testing                |
| 04  | [Response Normalization and Model Evaluation](./experiments/02-llm-api-integration/)                                                      | Token usage, pricing, performance metrics, normalization and model comparison |

Labs 02, 03 and 04 progressively extend the same LLM integration project.

Use the Git milestone links below to explore earlier implementations.

## Repository structure

```text
ai-engineering-starter-kit/
├── experiments/
│   ├── 01-tokenization/
│   │   ├── src/
│   │   ├── tests/
│   │   ├── index.js
│   │   ├── package.json
│   │   └── README.md
│   │
│   └── 02-llm-api-integration/
│       ├── config/
│       ├── services/
│       ├── normalizers/
│       ├── utils/
│       ├── tests/
│       ├── experiments/
│       │   ├── model-comparison/
│       │   ├── inspect-response.js
│       │   ├── mock-server.js
│       │   └── retry-experiment.js
│       ├── .env.example
│       ├── index.js
│       ├── package.json
│       └── README.md
│
├── .gitignore
└── README.md
```

The structure above highlights the main learning components.

## Experiments

### Lab 01 — Tokenization

Explore how LLM tokenizers represent text internally.

- Convert text into token IDs.
- Decode token IDs back into text.
- Compare words, characters and tokens.
- Inspect individual tokens.
- Compare `o200k_base` and `cl100k_base`.
- Experiment with multilingual text, emojis and source code.

[Open the tokenization experiment](./experiments/01-tokenization/)

### Lab 02 — Groq REST API Integration

Send your first chat completion request using the native Fetch API.

- Configure environment variables.
- Build an HTTP request.
- Authenticate using a Bearer token.
- Read assistant messages.
- Inspect finish reasons and token usage.
- Handle unsuccessful HTTP responses.

[Open the Lab 02 implementation](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-02-groq-rest-api/experiments/02-llm-api-integration)

### Lab 03 — Groq SDK, Error Handling and Testing

Integrate the Groq Node.js SDK and explore request failures.

- Create and configure an SDK client.
- Compare REST and SDK execution.
- Inject dependencies into reusable services.
- Handle SDK-specific errors.
- Simulate rate limits and server failures.
- Observe retry behavior and request timeouts.
- Write automated tests using Node.js.

[Open the Lab 03 implementation](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-03-groq-sdk/experiments/02-llm-api-integration)

### Lab 04 — Response Normalization and Model Evaluation

Turn raw provider responses into a consistent application-level structure.

- Normalize response metadata.
- Track input, output and reasoning tokens.
- Calculate estimated request costs.
- Measure application latency.
- Analyze provider queue and processing time.
- Calculate tokens per second.
- Format normalized responses for the terminal.
- Compare model performance across multiple prompts.
- Test normalization, pricing and formatting utilities.

[Open the complete LLM integration project](./experiments/02-llm-api-integration/)

[Open the model comparison experiment](./experiments/02-llm-api-integration/experiments/model-comparison/)

## Automated testing

The experiments use the built-in Node.js test runner and strict assertions.

The automated test suites can run without a live Groq API key after dependencies are installed.

| Project             | Automated tests |
| ------------------- | --------------: |
| Tokenization        |              25 |
| LLM API integration |              80 |
| **Total**           |         **105** |

Run tests from each project directory.

```bash
cd experiments/01-tokenization
npm ci
npm test
```

From the repository root, run the integration project tests separately.

```bash
cd experiments/02-llm-api-integration
npm ci
npm test
```

The tests cover validation, SDK interactions, error handling, token calculations, pricing, performance metrics and response formatting.

## Git milestones

Annotated Git tags preserve important stages of the learning journey.

| Milestone                      | Git tag                                                                                                                         |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Tokenization                   | [lab-01-tokenization](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-01-tokenization)                     |
| REST API integration           | [lab-02-groq-rest-api](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-02-groq-rest-api)                   |
| SDK integration and testing    | [lab-03-groq-sdk](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-03-groq-sdk)                             |
| Response normalization         | [lab-04-response-normalization](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-04-response-normalization) |
| Complete Lab 04 implementation | [lab-04-complete](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-04-complete)                             |

To explore a specific milestone locally, first ensure your working tree is clean.

```bash
git fetch --tags
git switch --detach lab-03-groq-sdk
```

Return to the latest implementation with:

```bash
git switch main
```

## API usage and estimated costs

Live inference experiments send requests to Groq and may consume API quota or incur charges, depending on your account.

The repository includes configurable model pricing for educational cost estimation.

Provider pricing, model availability and rate limits may change over time.

Check the provider's current documentation before running larger experiments.

## Security

- Keep API keys in local environment files.
- Never commit `.env` files containing credentials.
- Never expose provider API keys in browser-side code.
- Avoid sending confidential data to external inference providers.
- Review generated responses before using them in an application.
- Keep generated benchmark results private when they contain sensitive information.

## Learning scope

These experiments focus on the foundational engineering skills required to integrate LLMs into software applications.

Future learning topics include:

- Prompt design and system instructions.
- Model generation parameters.
- Streaming responses.
- Conversation history and context management.
- Full-stack AI chat applications.
- Retrieval-Augmented Generation (RAG).
- Tool calling and AI agents.
- Deployment, monitoring and production reliability.

## References

- [Groq documentation](https://console.groq.com/docs)
- [Groq Node.js SDK](https://github.com/groq/groq-typescript)
- [Node.js documentation](https://nodejs.org/docs/latest-v24.x/api/)
- [Node.js test runner](https://nodejs.org/docs/latest-v24.x/api/test.html)
- [js-tiktoken](https://www.npmjs.com/package/js-tiktoken)

---

Built for practical learning by **Future Stacks**.
