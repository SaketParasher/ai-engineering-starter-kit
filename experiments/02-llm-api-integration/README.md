# LLM API Integration with Groq and Node.js

This project demonstrates how a JavaScript application communicates with a Large Language Model provider, processes responses, handles failures and measures performance.

It combines three progressive labs from the AI Engineering Starter Kit.

| Lab | Focus                                                                             |
| --- | --------------------------------------------------------------------------------- |
| 02  | REST API integration using native Fetch                                           |
| 03  | SDK integration, error handling, retries and testing                              |
| 04  | Response normalization, performance metrics, cost estimation and model evaluation |

## 1. Getting started

Use Node.js 24 and npm.

From the repository root, run:

```bash
cd experiments/02-llm-api-integration
npm ci
```

Run all subsequent commands from this directory unless stated otherwise.

### Experiments that require an API key

| Experiment                             | Groq API key required |
| -------------------------------------- | --------------------- |
| Automated unit tests                   | No                    |
| Local mock server                      | No                    |
| Retry and timeout experiments          | No                    |
| REST API integration                   | Yes                   |
| SDK integration                        | Yes                   |
| Response inspection                    | Yes                   |
| Model comparison runner                | Yes                   |
| Analysis of existing benchmark results | No                    |

## 2. Configure environment variables

Create a [Groq API key](https://console.groq.com/keys).

Copy the environment template using Git Bash or a compatible shell.

```bash
cp -n .env.example .env
```

Update your local `.env` file.

```dotenv
GROQ_API_KEY=your_key_here
GROQ_MODEL=openai/gpt-oss-20b
GROQ_API_ORIGIN=https://api.groq.com
```

| Variable          | Purpose                               |
| ----------------- | ------------------------------------- |
| `GROQ_API_KEY`    | Authenticates live inference requests |
| `GROQ_MODEL`      | Selects the default inference model   |
| `GROQ_API_ORIGIN` | Configures the REST API origin        |

The shared environment validator requires all three values.

The REST service uses the configured origin. The SDK client uses its default endpoint.

Keep the API key private and outside version control.

## 3. Explore the project structure

```text
02-llm-api-integration/
├── config/
│   ├── env.js
│   ├── groq.client.js
│   └── model-pricing.js
├── services/
│   ├── groq-rest.service.js
│   └── groq-sdk.service.js
├── normalizers/
│   └── groq.normalizer.js
├── utils/
│   ├── calculate-cost.js
│   ├── format-response.js
│   ├── get-error-message.js
│   ├── metrics.js
│   └── validate-prompt.js
├── experiments/
│   ├── inspect-response.js
│   ├── mock-server.js
│   ├── retry-experiment.js
│   └── model-comparison/
│       ├── config.js
│       ├── run.js
│       ├── analyze.js
│       └── README.md
├── tests/
├── .env.example
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

### Responsibilities

| Component      | Responsibility                                                       |
| -------------- | -------------------------------------------------------------------- |
| `config/`      | Environment validation, SDK initialization and pricing configuration |
| `services/`    | Communication with the inference provider                            |
| `normalizers/` | Conversion of provider responses into a common structure             |
| `utils/`       | Validation, calculations, formatting and error messages              |
| `experiments/` | Independent learning experiments                                     |
| `tests/`       | Automated verification                                               |
| `index.js`     | Application execution and orchestration                              |

## 4. Run the REST and SDK integrations

Both execution modes send the same prompt.

> Explain JavaScript closures in three short sentences.

### SDK mode

```bash
npm start
```

Or explicitly select SDK mode.

```bash
npm run start:sdk
```

### REST mode

```bash
npm run start:rest
```

### Invalid execution mode

```bash
npm start -- invalid
```

Expected error:

```text
Execution mode must be either rest or sdk.
```

The application rejects unsupported execution modes before sending an inference request.

### REST and SDK comparison

| Feature               | REST                            | SDK                         |
| --------------------- | ------------------------------- | --------------------------- |
| HTTP requests         | Native Fetch                    | Groq SDK                    |
| Authorization         | Manually constructed header     | SDK client                  |
| Request serialization | Manual                          | SDK-managed                 |
| HTTP error handling   | Manual response checks          | SDK error classes           |
| Request timeout       | No explicit application timeout | 30 seconds                  |
| Automatic SDK retries | Not applicable                  | Disabled in the main client |

Generated responses and token usage may differ between repeated requests.

## 5. Understand the request lifecycle

```mermaid
flowchart TD
    A[Validate execution mode] --> B[Validate environment]
    B --> C{Execution mode}
    C -->|REST| D[REST service]
    C -->|SDK| E[SDK service]
    D --> F[Raw Groq response]
    E --> F
    F --> G[Measure elapsed request time]
    G --> H[Look up model pricing]
    H --> I[Normalize response]
    I --> J[Calculate metrics and estimated costs]
    J --> K[Format CLI report]
```

The application measures the service call using `performance.now()`.

SDK client initialization, response normalization and terminal formatting are excluded from the measured request latency.

## 6. Inspect raw response metadata

Run the response inspection experiment.

```bash
node --env-file=.env experiments/inspect-response.js
```

The experiment compares different prompt categories, including factual questions, technical explanations and mathematical reasoning.

Inspect the assistant response, finish reason, token consumption and provider timing data.

### Important response properties

| Property          | Meaning                                                    |
| ----------------- | ---------------------------------------------------------- |
| `id`              | Provider-generated response identifier                     |
| `model`           | Model identifier returned by the provider                  |
| `created`         | Unix timestamp in seconds                                  |
| `choices`         | Generated completion choices                               |
| `message.role`    | Role associated with the generated message                 |
| `message.content` | Visible assistant text                                     |
| `finish_reason`   | Reason generation ended                                    |
| `usage`           | Token consumption and provider-reported timing information |

### Common finish reasons

| Finish reason | Interpretation                                 |
| ------------- | ---------------------------------------------- |
| `stop`        | Generation reached a normal stopping condition |
| `length`      | Generation reached a token limit               |
| `tool_calls`  | The model requested one or more tool calls     |

A completion may contain no visible text when generation reaches a token limit or requests a tool.

This project preserves those finish reasons. Tool execution is outside the scope of this lab.

## 7. Normalize provider responses

Different inference providers may expose equivalent information through different response structures.

The [Groq normalizer](normalizers/groq.normalizer.js) converts Groq-specific fields into a consistent application-level object.

### Example normalized response

```json
{
  "provider": "groq",
  "providerResponseId": "chatcmpl-mock-001",
  "model": "openai/gpt-oss-20b",
  "role": "assistant",
  "content": "Hello from Groq!",
  "finishReason": "stop",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "usage": {
    "inputTokens": 100,
    "outputTokens": 200,
    "reasoningTokens": 150,
    "totalTokens": 300
  },
  "performance": {
    "queueTimeMs": 100,
    "promptTimeMs": 50,
    "completionTimeMs": 200,
    "totalTimeMs": 250,
    "providerTimeWithQueueMs": 350,
    "tokensPerSecond": 1000,
    "latencyMs": 450.75
  },
  "estimatedCost": {
    "currency": "USD",
    "inputCost": 0.000017,
    "outputCost": 0.000072,
    "totalCost": 0.000089
  }
}
```

This example uses the mock response and pricing values from the automated tests.

### Normalization rules

- Preserve valid zero values.
- Represent unavailable measurements as `null`.
- Preserve assistant text formatting.
- Validate the first completion choice.
- Preserve the provider's finish reason.
- Keep application latency separate from provider timing.
- Preserve partial cost information when possible.
- Avoid modifying the original provider response.

## 8. Understand token usage

| Normalized field  | Provider field                               |
| ----------------- | -------------------------------------------- |
| `inputTokens`     | `prompt_tokens`                              |
| `outputTokens`    | `completion_tokens`                          |
| `reasoningTokens` | `completion_tokens_details.reasoning_tokens` |
| `totalTokens`     | `total_tokens`                               |

Reasoning tokens are already included in the reported completion tokens for the responses used in this lab.

Adding reasoning tokens again would double-count consumption.

A missing reasoning token count is represented as `null`. An explicitly reported count of zero remains zero.

## 9. Estimate request costs

The [pricing configuration](config/model-pricing.js) stores input and output prices in USD per million tokens.

The application looks up pricing using the model identifier returned by the provider.

### Calculation

```text
Input cost = Input tokens × Input price per million ÷ 1,000,000

Output cost = Output tokens × Output price per million ÷ 1,000,000

Total cost = Input cost + Output cost
```

### Example

Using the configured GPT-OSS 20B example rates:

| Measurement              |     Value |
| ------------------------ | --------: |
| Input tokens             |       100 |
| Output tokens            |       200 |
| Input price per million  |     $0.17 |
| Output price per million |     $0.36 |
| Estimated input cost     | $0.000017 |
| Estimated output cost    | $0.000072 |
| Estimated total cost     | $0.000089 |

If pricing or usage is incomplete, the application preserves any available partial cost and returns `null` for the unavailable total.

These calculations provide educational estimates. Actual charges depend on provider pricing and applicable billing rules.

## 10. Measure LLM performance

The [metrics utilities](utils/metrics.js) convert provider timing values and calculate generation throughput.

| Metric              | Description                                      |
| ------------------- | ------------------------------------------------ |
| Queue Time          | Time spent waiting before processing             |
| Prompt Time         | Provider-reported prompt processing duration     |
| Completion Time     | Provider-reported completion generation duration |
| Provider Total Time | Provider-reported total processing duration      |
| Provider + Queue    | Sum of queue time and total processing time      |
| Generation Speed    | Completion tokens generated per second           |
| Request Latency     | Application-measured service call duration       |

### Generation throughput

```text
Tokens per second = Completion tokens ÷ Completion time in seconds
```

### Provider time including queue

```text
Provider time including queue = Queue time + Provider total time
```

Provider timing values are converted from seconds to milliseconds.

Application latency may also include network communication, request serialization, response parsing and other client-side overhead.

The difference between application latency and provider-reported duration cannot independently identify exact network latency.

### Example CLI report

```text
=======================================================
                      AI RESPONSE
=======================================================

Provider              : groq
Model                 : openai/gpt-oss-20b
Response ID           : chatcmpl-mock-001
Finish Reason         : stop
Created At            : 2024-01-01T00:00:00.000Z

ASSISTANT
-------------------------------------------------------
Hello from Groq!

TOKEN USAGE
-------------------------------------------------------
Input Tokens          : 100
Output Tokens         : 200
Reasoning Tokens      : 150
Total Tokens          : 300

PERFORMANCE
-------------------------------------------------------
Queue Time            : 100.00 ms
Prompt Time           : 50.00 ms
Completion Time       : 200.00 ms
Provider Total Time   : 250.00 ms
Provider + Queue      : 350.00 ms
Generation Speed      : 1,000.00 tokens/sec
Request Latency       : 450.75 ms

ESTIMATED COST (USD)
-------------------------------------------------------
Input Cost            : $0.00001700
Output Cost           : $0.00007200
Total Cost            : $0.00008900

=======================================================
```

The formatter displays unavailable measurements as `N/A`.

## 11. Explore SDK errors

The [error message utility](utils/get-error-message.js) converts SDK errors into readable application messages.

| Error                       | Typical cause                 |
| --------------------------- | ----------------------------- |
| `AuthenticationError`       | Invalid credentials           |
| `BadRequestError`           | Invalid request parameters    |
| `PermissionDeniedError`     | Insufficient permissions      |
| `NotFoundError`             | Unavailable model or resource |
| `UnprocessableEntityError`  | Request cannot be processed   |
| `RateLimitError`            | Rate limit exceeded           |
| `APIConnectionTimeoutError` | Request timeout               |
| `APIConnectionError`        | Connection failure            |
| `InternalServerError`       | Provider-side server failure  |

The REST implementation handles HTTP responses manually. SDK-specific error mappings apply to SDK requests.

## 12. Observe retries using a local mock server

A single SDK call can produce multiple HTTP requests.

This experiment demonstrates retry behavior without requiring a live API key or consuming inference quota.

Open two terminals in the integration project directory.

### Terminal 1 — Start the mock server

```bash
node experiments/mock-server.js 500
```

### Terminal 2 — Run the retry client

```bash
node experiments/retry-experiment.js 2
```

The client allows two retries. When every request receives a retryable HTTP 500 response, the server should receive three requests.

```text
Total attempts = Initial request + Maximum retries
```

This represents the maximum number of attempts. Successful responses and non-retryable errors can stop execution earlier.

### Retry scenarios

Stop and restart the mock server before each scenario.

The request counter belongs to the server process and persists across client executions.

| Scenario               | Server arguments   | Client arguments | Expected requests | Expected result           |
| ---------------------- | ------------------ | ---------------- | ----------------: | ------------------------- |
| A. No retries          | `500`              | `0`              |                 1 | InternalServerError       |
| B. Retries exhausted   | `500`              | `2`              |                 3 | InternalServerError       |
| C. Invalid credentials | `401`              | `2`              |                 1 | AuthenticationError       |
| D. Rate limit          | `429`              | `2`              |                 3 | RateLimitError            |
| E. Recovery            | `500 recovery`     | `2`              |                 3 | Successful response       |
| F. Client timeout      | `500 timeout 2000` | `2 500`          |                 3 | APIConnectionTimeoutError |
| G. Longer timeout      | `500 timeout 2000` | `0 3000`         |                 1 | InternalServerError       |

### Example recovery experiment

Terminal 1:

```bash
node experiments/mock-server.js 500 recovery
```

Terminal 2:

```bash
node experiments/retry-experiment.js 2
```

The server simulates temporary failures before returning a successful response.

### Example timeout experiment

Terminal 1:

```bash
node experiments/mock-server.js 500 timeout 2000
```

Terminal 2:

```bash
node experiments/retry-experiment.js 2 500
```

The server waits 2,000 milliseconds before responding. Each client attempt allows only 500 milliseconds.

With two retries, the total execution duration includes up to three attempt timeouts, retry delays and additional overhead.

A 500 ms per-attempt timeout can therefore result in an overall execution duration of several seconds.

### Important observations

- Invalid credentials generally require configuration changes.
- Retryable failures may recover on subsequent attempts.
- Automatic retries increase the maximum possible request duration.
- A successful SDK call may involve multiple HTTP attempts.
- Server request arrival intervals include earlier attempt durations and other overhead.
- Timeout errors can occur without an available HTTP status.

The mock server listens on `127.0.0.1:4000`.

Check its availability with:

```bash
curl -i http://127.0.0.1:4000/
```

The mock server clears pending response timers when clients disconnect.

The retry client exits with code 1 for failed requests, including deliberately simulated failures.

## 13. Compare LLM models

The model comparison experiment evaluates two models using a shared collection of prompts.

It measures:

- Request success rate.
- Average and median latency.
- P95 latency.
- Queue and completion time.
- Token generation throughput.
- Input, output and reasoning token usage.
- Estimated request costs.

Start with a smoke test.

```bash
node --env-file=.env experiments/model-comparison/run.js --smoke
```

Read the [model comparison guide](experiments/model-comparison/README.md) before running the full benchmark.

## 14. Run automated tests

The test suite uses `node:test` and `node:assert/strict`.

```bash
npm test
```

The tests run without live inference requests.

### Test coverage by component

| Test file                   |  Tests | Main responsibility                         |
| --------------------------- | -----: | ------------------------------------------- |
| `validate-prompt.test.js`   |     11 | Prompt validation                           |
| `groq-sdk.service.test.js`  |      7 | SDK interactions and error propagation      |
| `get-error-message.test.js` |     20 | Error classification and fallback messages  |
| `model-pricing.test.js`     |      6 | Pricing lookup and immutability             |
| `calculate-cost.test.js`    |     15 | Token and request cost estimation           |
| `metrics.test.js`           |      9 | Timing, throughput and timestamp conversion |
| `groq.normalizer.test.js`   |      8 | Response normalization and validation       |
| `format-response.test.js`   |      4 | CLI formatting and output isolation         |
| **Total**                   | **80** |                                             |

Run an individual test file.

```bash
node --test tests/groq.normalizer.test.js
```

### Testing concepts demonstrated

- Unit testing.
- Parameterized testing.
- Dependency injection.
- Mock functions and call inspection.
- Asynchronous error assertions.
- Test fixtures and isolation.
- Floating-point approximate equality.
- Boundary conditions.
- Regression testing.
- Pattern matching with regular expressions.

The automated tests verify application behavior. Evaluating the factual quality of generated answers requires a separate evaluation process.

## 15. Learning milestones

| Milestone                | Source                                                                                                                                             |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| REST API integration     | [Lab 02](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-02-groq-rest-api/experiments/02-llm-api-integration)                 |
| SDK, retries and testing | [Lab 03](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-03-groq-sdk/experiments/02-llm-api-integration)                      |
| Response normalization   | [Lab 04 — Core](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-04-response-normalization/experiments/02-llm-api-integration) |
| Complete implementation  | [Lab 04 — Complete](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-04-complete/experiments/02-llm-api-integration)           |

## References

- [Groq API reference](https://console.groq.com/docs/api-reference)
- [Groq Node.js SDK](https://github.com/groq/groq-typescript)
- [Groq models](https://console.groq.com/docs/models)
- [Node.js test runner](https://nodejs.org/docs/latest-v24.x/api/test.html)

---

[Return to the AI Engineering Starter Kit](../../README.md)
