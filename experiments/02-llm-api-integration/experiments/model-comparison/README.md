# Comparing LLM Performance, Token Usage and Cost

This experiment demonstrates how to compare Large Language Models using a shared evaluation dataset and repeatable request configuration.

The goal is to understand the trade-offs between response quality, latency, generation throughput, token consumption and estimated cost.

## 1. Learning objectives

After completing this experiment, you should understand how to:

- Design a small evaluation dataset.
- Compare models using identical prompts.
- Run smoke tests before larger experiments.
- Separate warm-up requests from measured requests.
- Alternate model execution order.
- Calculate average, median and percentile latency.
- Compare token usage and estimated costs.
- Evaluate generated responses using predefined criteria.
- Recognize the limitations of small benchmarks.

## 2. Models

The experiment uses two models hosted by Groq.

| Model        | Model identifier      |
| ------------ | --------------------- |
| GPT-OSS 20B  | `openai/gpt-oss-20b`  |
| GPT-OSS 120B | `openai/gpt-oss-120b` |

Model availability may change. Confirm access to the configured models before running the experiment.

## 3. Files

| File                                     | Responsibility                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| [config.js](config.js)                   | Model identifiers, evaluation prompts and benchmark configuration      |
| [run.js](run.js)                         | Warm-up, sequential inference requests and result collection           |
| [analyze.js](analyze.js)                 | Statistical analysis and terminal reports                              |
| `results.json`                           | Locally generated benchmark results                                    |
| [analyze-quality.js](analyze-quality.js) | Calculates rubric-based quality scores from published review decisions |
| [samples/](samples/)                     | Sanitized historical benchmark and quality evaluation datasets         |

The generated `results.json` file is excluded from Git.

## 4. Setup

Run the following commands from the repository root.

```bash
cd experiments/02-llm-api-integration
npm ci
```

Configure your local `.env` file using the [LLM integration setup instructions](../../README.md).

Run all commands below from the `02-llm-api-integration` directory.

### Explore the published benchmark without an API key

A sanitized historical dataset containing all 36 measured responses is available in the [samples directory](samples/).

You can analyze the recorded results without configuring a Groq API key or consuming inference credits.

From the `02-llm-api-integration` directory, run:

```bash
node experiments/model-comparison/analyze.js --sample
```

Calculate the published response quality scores:

```bash
node experiments/model-comparison/analyze-quality.js
```

The sample includes the original generated responses, recorded performance metrics, estimated costs and reconstructed rubric-based scoring decisions.

See the [offline dataset documentation](samples/README.md) for provenance, sanitization details and evaluation limitations.

## 5. Evaluation dataset

The experiment contains six prompts covering different application tasks.

| Category               | Evaluation objective                                                           |
| ---------------------- | ------------------------------------------------------------------------------ |
| Factual Accuracy       | Return the correct answer without additional explanation                       |
| Mathematical Reasoning | Calculate profit and profit percentage correctly                               |
| Technical Explanation  | Explain the JavaScript event loop in exactly three beginner-friendly sentences |
| Code Generation        | Remove duplicate numbers while preserving their original order                 |
| Debugging              | Identify and correct an accumulation bug                                       |
| Instruction Following  | Return valid JSON with the required structure                                  |

Each evaluation includes criteria that can be used to review the generated answer.

See [config.js](config.js) for the complete prompts.

## 6. Benchmark configuration

The recorded full experiment used the following configuration.

| Setting                    |    Value |
| -------------------------- | -------: |
| Models                     |        2 |
| Evaluation prompts         |        6 |
| Repetitions per prompt     |        3 |
| Warm-up requests per model |        1 |
| Delay between requests     | 7,000 ms |
| Maximum completion tokens  |      512 |

### Number of requests

```text
Measured requests = Models × Prompts × Repetitions

                  = 2 × 6 × 3

                  = 36
```

```text
Warm-up requests = 2 × 1
                 = 2

Total planned requests = 36 + 2
                       = 38
```

Warm-up requests consume inference resources and are excluded from the measured benchmark statistics.

Review your API quota and applicable pricing before starting the experiment.

## 7. Run a smoke test

```bash
node --env-file=.env experiments/model-comparison/run.js --smoke
```

Smoke mode uses the first evaluation prompt and one repetition per model.

It helps verify:

- API authentication.
- Model accessibility.
- SDK request configuration.
- Response normalization.
- Local result storage.

Expected request count:

```text
Models: 2
Prompts: 1
Repetitions: 1
Total measured requests: 2
```

Run the full benchmark after confirming that the smoke test succeeds.

## 8. Run the full benchmark

```bash
node --env-file=.env experiments/model-comparison/run.js
```

The runner:

1. Validates environment configuration.
2. Creates the Groq SDK client.
3. Performs warm-up requests.
4. Executes evaluation prompts sequentially.
5. Alternates model execution order.
6. Measures request latency.
7. Normalizes each response.
8. Records successful and failed observations.
9. Saves the benchmark results locally.

The configured delay means the full experiment takes several minutes.

### Example execution summary

```text
=============================================
MODEL COMPARISON
=============================================
Mode: FULL
Models: 2
Prompts: 6
Repetitions: 3
Total measured requests: 36

Starting warm-up requests...

Warming up GPT-OSS 20B...
Warm-up completed.

Warming up GPT-OSS 120B...
Warm-up completed.
```

Example progress:

```text
[1/36] GPT-OSS 20B | Factual Accuracy | Round 1
SUCCESS - 474.06 ms

[2/36] GPT-OSS 120B | Factual Accuracy | Round 1
SUCCESS - 461.92 ms
```

Example completion summary:

```text
EXPERIMENT COMPLETED

Successful requests: 36
Failed requests: 0
Results saved to results.json
```

### Preserve your results

The runner writes to:

```text
experiments/model-comparison/results.json
```

A subsequent execution can overwrite the previous results.

Save a separate copy before starting another experiment if you want to retain an earlier run.

## 9. Why use warm-up requests?

The first request may involve additional initialization work, connection establishment or provider-side preparation.

Warm-up requests can reduce the influence of some initialization effects on measured results.

They cannot guarantee identical infrastructure conditions for every request.

## 10. Why execute requests sequentially?

Sequential execution reduces competition between requests generated by the benchmark itself.

It also makes request timing easier to understand and helps control the request rate.

The experiment measures individual request behavior under a sequential workload.

Concurrent workloads require a separate evaluation.

## 11. Why alternate model execution order?

Always executing one model first can introduce ordering bias.

For example:

| Round | First model  | Second model |
| ----- | ------------ | ------------ |
| 1     | GPT-OSS 20B  | GPT-OSS 120B |
| 2     | GPT-OSS 120B | GPT-OSS 20B  |
| 3     | GPT-OSS 20B  | GPT-OSS 120B |

Alternating the order helps distribute some timing-related effects across models.

External factors such as provider load and network conditions still influence the results.

## 12. Analyze existing results

```bash
node experiments/model-comparison/analyze.js
```

The analysis script reads the locally generated `results.json` file.

It does not require additional inference requests.

The script produces three reports:

- Request and latency summary.
- Performance and token usage.
- Estimated cost comparison.

## 13. Understanding the statistics

### Average latency

The arithmetic mean of recorded latency values.

```text
Average = Sum of latency values ÷ Number of observations
```

A small number of slow requests can significantly increase the average.

### Median latency

The middle value of the sorted latency observations.

For an even number of observations, the median is the average of the two middle values.

Example:

```text
Sorted observations = [100, 200, 300, 400]

Median = (200 + 300) ÷ 2
       = 250 ms
```

### P95 latency

The 95th percentile helps describe slower requests within a dataset.

This experiment uses the nearest-rank method.

```text
Rank = ceil(0.95 × Number of observations)
```

For 18 observations:

```text
Rank = ceil(0.95 × 18)
     = 18
```

The 18th sorted observation is also the maximum latency.

This explains why P95 and maximum latency are identical in the recorded experiment.

Larger datasets provide more useful information about tail latency.

### Generation throughput

```text
Tokens per second = Output tokens ÷ Completion time
```

A model with higher generation throughput may still have higher overall request latency because of queue time, output length and other factors.

### Success rate

```text
Success rate = Successful requests ÷ Total requests × 100
```

A successful request confirms that the integration processed a response.

Separate evaluation is needed to determine whether the generated answer was correct and useful.

## 14. Recorded benchmark results

The following results were collected during a full experiment on December 28, 2026.

The dataset contains 36 measured requests across two models and six evaluation categories.

These observations illustrate one experimental run.

### Request and latency summary

| Metric              | GPT-OSS 20B | GPT-OSS 120B |
| ------------------- | ----------: | -----------: |
| Measured requests   |          18 |           18 |
| Successful requests |          18 |           18 |
| Failed requests     |           0 |            0 |
| Truncated responses |           0 |            0 |
| Success rate        |        100% |         100% |
| Average latency     |   627.79 ms |    588.69 ms |
| Median latency      |   673.85 ms |    579.97 ms |
| P95 latency         |   883.28 ms |    922.44 ms |
| Minimum latency     |   214.00 ms |    184.57 ms |
| Maximum latency     |   883.28 ms |    922.44 ms |

### Performance and token usage

| Metric                   | GPT-OSS 20B | GPT-OSS 120B |
| ------------------------ | ----------: | -----------: |
| Average queue time       |   221.26 ms |    174.10 ms |
| Average completion time  |   205.55 ms |    214.10 ms |
| Average generation speed |  953.29 TPS |   783.82 TPS |
| Average input tokens     |      102.83 |       102.83 |
| Average output tokens    |      196.06 |       162.28 |
| Average reasoning tokens |      143.94 |       107.17 |

### Estimated cost comparison

| Metric               | GPT-OSS 20B | GPT-OSS 120B |
| -------------------- | ----------: | -----------: |
| Priced requests      |          18 |           18 |
| Average request cost | $0.00008806 |  $0.00014915 |
| Total estimated cost | $0.00158511 |  $0.00268474 |

Cost estimates use the pricing configuration available during the experiment.

Warm-up requests are excluded from the displayed cost totals.

## 15. Interpreting the results

### Generation speed and latency

GPT-OSS 20B generated more tokens per second.

GPT-OSS 120B recorded approximately 6.23% lower average request latency in this run.

The observed queue times and output token counts help explain why the higher-throughput model did not finish first on average.

### Model size and token consumption

GPT-OSS 120B generated fewer output and reasoning tokens on average in this dataset.

Model parameter count alone cannot predict token consumption for a particular workload.

### Cost trade-offs

GPT-OSS 120B had an approximately 69% higher average estimated request cost in this experiment.

A model selection decision should consider the value of any improvement in answer quality alongside the additional cost.

### Response truncation

Neither model produced a recorded `length` finish reason during this run.

Different prompts or completion budgets may produce truncated responses.

## 16. Evaluate response quality

Performance measurements do not establish whether a model produced a useful answer.

Review the generated content in `results.json` using the evaluation criteria defined in `config.js`.

### Suggested evaluation checklist

| Category               | Criteria                                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| Factual Accuracy       | Correct city and no unnecessary explanation                                                                |
| Mathematical Reasoning | Correct profit, correct percentage and requested output format                                             |
| Technical Explanation  | Technical accuracy, exactly three sentences, accessible language and no code                               |
| Code Generation        | Correct function name, duplicate removal, order preservation, expected example result and requested format |
| Debugging              | Correct bug identification, corrected implementation and one-sentence explanation                          |
| Instruction Following  | Valid JSON, required properties, exactly three use cases and no additional text                            |

A simple scoring method awards one point for each satisfied criterion.

```text
Response score = Satisfied criteria ÷ Total criteria × 100
```

Calculate the average response score for each category and then average the category scores to give each category equal weight.

Document any subjective judgments and apply the same scoring rules to both models.

Generated code should be reviewed before execution. Functional verification should use controlled tests.

### Reproduce the recorded quality scores

The original benchmark responses were reviewed using an AI-assisted scoring rubric.

The published evaluation records were reconstructed from the original responses and documented scoring deductions.

Run:

```bash
node experiments/model-comparison/analyze-quality.js
```

| Model        | Recorded quality score |
| ------------ | ---------------------: |
| GPT-OSS 20B  |                 92.04% |
| GPT-OSS 120B |                 95.28% |

The script reproduces the scoring arithmetic using stored evaluation decisions.

Readers can independently inspect the responses, review the scoring criteria and modify the evaluation records to explore alternative judgments.

Generated JavaScript functions were reviewed statically during the original evaluation.

[Explore the complete evaluation dataset](samples/README.md)

## 17. Experiment limitations

The recorded experiment has several limitations.

- Only two models were evaluated.
- Each model received 18 measured requests.
- The dataset contains six prompts.
- Provider load and network conditions can change.
- Model outputs may vary between executions.
- The experiment measures non-streaming request latency.
- Concurrent user traffic is outside the experiment scope.
- Estimated costs depend on the configured pricing.
- Subjective response quality requires consistent evaluation criteria.

Avoid generalizing these observations to every AI application.

## 18. Additional exercises

Try extending the experiment.

1. Add prompts from your own application domain.
2. Compare short and long responses.
3. Change the completion token budget.
4. Increase the number of repetitions.
5. Compare latency at different times of day.
6. Investigate truncated responses.
7. Evaluate content quality alongside estimated cost.

Review potential API usage before increasing the benchmark workload.

---

[Return to the LLM integration project](../../README.md)

[Return to the AI Engineering Starter Kit](../../../../README.md)
