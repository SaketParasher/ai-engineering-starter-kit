# Lab 03 — Groq SDK, retries and testing in Node.js

How can one SDK call produce three HTTP requests? Run the local experiment below to count attempts, watch a server recover and see why a 500 ms timeout can take nearly three seconds to report.

This lab builds on [Lab 02 — REST with native Fetch](https://github.com/SaketParasher/ai-engineering-starter-kit/tree/lab-02-groq-rest-api/experiments/02-llm-api-integration). Both implementations use Groq and send the same prompt. The SDK handles request serialization, authentication headers and HTTP error classification.

## Start here

Use Node.js 24 and npm. From the repository root, run the following commands in Git Bash or a compatible shell.

```bash
cd experiments/02-llm-api-integration
npm ci
npm test
```

The lockfile pins `groq-sdk` to 1.6.0. After installation, the unit tests and local HTTP experiments run without an API key, an environment file or a live inference request. Run all subsequent commands from this directory.

## 1. Test the application logic

The 38 tests use `node:test` and strict assertions. Run any file independently.

| Command | Tests | What it checks |
| --- | ---: | --- |
| `node --test tests/validate-prompt.test.js` | 11 | Valid text, whitespace and invalid types |
| `node --test tests/groq-sdk.service.test.js` | 7 | Payload, call count, prompt preservation and error identity |
| `node --test tests/get-error-message.test.js` | 20 | SDK errors, native errors and unexpected thrown values |

The SDK service accepts a client argument. Tests supply a small object with a tracked `chat.completions.create` function. This lets them verify that an invalid prompt triggers zero calls. The payload test temporarily sets `GROQ_MODEL` and restores the original environment afterward.

These tests cover service behavior. The next experiment exercises the real SDK over HTTP.

## 2. Observe retries on localhost

Open two terminals in this directory. Start the server in terminal 1.

```bash
node experiments/mock-server.js 500
```

Run the client once in terminal 2.

```bash
node experiments/retry-experiment.js 2
```

The client calls the SDK once. The server should log three POST requests because each HTTP 500 is eligible for retry and the client allows two retries. The client reports the final error after exhausting those retries.

### Try all seven scenarios

Stop the server with Ctrl+C and restart it before each row. The counter belongs to the server process and persists across client runs. Use the same commands above, replacing their arguments with the values in the table.

| Scenario | Server arguments | Client arguments | Requests | Expected client result |
| --- | --- | --- | ---: | --- |
| A. No retries | `500` | `0` | 1 | InternalServerError |
| B. Retries exhausted | `500` | `2` | 3 | InternalServerError |
| C. Invalid credentials | `401` | `2` | 1 | AuthenticationError |
| D. Rate limit | `429` | `2` | 3 | RateLimitError |
| E. Recovery | `500 recovery` | `2` | 3 | Mock response generated successfully. |
| F. Client times out | `500 timeout 2000` | `2 500` | 3 | APIConnectionTimeoutError |
| G. Client waits longer | `500 timeout 2000` | `0 3000` | 1 | InternalServerError |

The server accepts a failure status, mode and delay in milliseconds. Recovery mode succeeds from request three onward. Timeout mode delays the response by 2,000 ms by default. The client accepts a retry count and a per-attempt timeout in milliseconds. Defaults are two retries and 3,000 ms.

The client exits with code 1 on failure, including the deliberately simulated failures. Only E should exit with code 0 in this table.

### Interpret the results

- **B and C** show why a retry count is an upper limit. Changing the delay cannot fix invalid credentials.
- **E** shows that the caller can receive a successful response even when two HTTP attempts failed.
- **F and G** use the same server delay. In F, each attempt times out before receiving headers, so the HTTP status is unavailable. In G, the server has time to return HTTP 500. This checks that the server really sends a delayed response.
- **Timing** varies. One run of F took 2,792.15 ms. Three 500 ms attempt timeouts account for about 1,500 ms. Retry waits and overhead account for the rest. The server logs gaps between arrivals, which also include time spent waiting for earlier attempts. These gaps are not exact SDK backoff delays.

The server listens on `127.0.0.1:4000`. It clears pending timers when clients disconnect. If the port is busy, stop the previous mock server. Check the running server with `curl -i http://127.0.0.1:4000/`.

## 3. Compare live SDK and REST calls

These commands send prompts to Groq and may consume your account quota. Create a [Groq API key](https://console.groq.com/keys). If you already have a local `.env`, keep it and check its values. Otherwise, copy the example once.

```bash
cp -n .env.example .env
```

Set your key locally. Keep it out of Git, screenshots and client-side code.

```dotenv
GROQ_API_KEY=your_key_here
GROQ_MODEL=openai/gpt-oss-20b
GROQ_API_ORIGIN=https://api.groq.com
```

Choose a model available to your account. The shared validator requires all three settings. The REST service uses the configured origin, while the SDK client uses its default endpoint.

| Command | Behavior |
| --- | --- |
| `npm start` or `npm run start:sdk` | SDK with a 30-second timeout and automatic retries disabled |
| `npm run start:rest` | Native Fetch with manual HTTP handling |
| `npm start -- invalid` | Rejects the mode before sending a request |

Both modes ask “Explain JavaScript closures in three short sentences.” Compare the assistant text, finish reason and token usage. In one pair of runs, both inputs used 80 tokens. REST reported 266 output tokens and the SDK reported 198. Generated text varies, so this comparison cannot establish a cost advantage.

## Code map

- [index.js](index.js) selects the mode and handles failures.
- [Environment validation](config/env.js) runs before [SDK client creation](config/groq.client.js).
- [REST service](services/groq-rest.service.js) and [SDK service](services/groq-sdk.service.js) share [prompt validation](utils/validate-prompt.js).
- [Response formatter](utils/format-response.js) displays text completions. [Error messages](utils/get-error-message.js) map SDK exceptions to readable CLI output.
- [Mock server](experiments/mock-server.js) and [retry client](experiments/retry-experiment.js) reproduce the HTTP scenarios.

The REST example assumes JSON responses. Its errors follow the native JavaScript error path. The SDK-specific mappings apply to SDK errors. Neither the CLI nor the unit suite evaluates the factual quality of generated answers.

## References

[Groq Node.js SDK](https://github.com/groq/groq-typescript) · [Groq API reference](https://console.groq.com/docs/api-reference) · [Node.js test runner](https://nodejs.org/docs/latest-v24.x/api/test.html)
