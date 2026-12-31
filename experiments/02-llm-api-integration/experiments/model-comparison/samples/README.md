# Offline Benchmark Dataset

This directory contains a sanitized historical benchmark dataset and its accompanying response quality evaluation records.

Readers can inspect the original generated responses, reproduce the performance statistics and calculate the published quality scores without making live API requests.

## Dataset overview

| Property                  | Value                        |
| ------------------------- | ---------------------------- |
| Experiment date           | December 28, 2026            |
| Inference provider        | Groq                         |
| Models                    | GPT-OSS 20B and GPT-OSS 120B |
| Evaluation categories     | 6                            |
| Repetitions per category  | 3                            |
| Measured requests         | 36                           |
| Successful requests       | 36                           |
| Failed requests           | 0                            |
| Maximum completion tokens | 512                          |

Warm-up requests are excluded from the measured observations.

## Files

### benchmark-results.json

Contains the recorded benchmark observations, including:

- Model identifiers.
- Evaluation categories.
- Prompt identifiers.
- Repetition numbers.
- Generated assistant responses.
- Finish reasons.
- Token usage.
- Provider timing measurements.
- Application latency.
- Estimated request costs.

### quality-evaluation.json

Contains:

- Evaluation prompts.
- Evaluation criteria.
- Individual response review decisions.
- Comments explaining scoring deductions.

Each review is associated with a benchmark observation through its model ID, prompt ID and round number.

## Running the offline analysis

From the repository root:

```bash
cd experiments/02-llm-api-integration/experiments/model-comparison
```

Run the performance analysis.

```bash
node analyze.js --sample
```

Run the response quality analysis.

```bash
node analyze-quality.js
```

Both analysis scripts use built-in Node.js modules.

No API key, environment file or live inference request is required.

## Dataset sanitization

The published dataset was prepared from a recorded benchmark run.

The following information was removed or generalized:

- Provider-generated response identifiers.
- Individual response creation timestamps.
- Exact benchmark generation time.

The generated assistant responses, recorded numerical measurements and estimated costs were preserved.

The sample contains educational prompts and responses selected for this experiment.

## Performance results

| Metric                   | GPT-OSS 20B | GPT-OSS 120B |
| ------------------------ | ----------: | -----------: |
| Average latency          |   627.79 ms |    588.69 ms |
| Median latency           |   673.85 ms |    579.97 ms |
| P95 latency              |   883.28 ms |    922.44 ms |
| Average generation speed |  953.29 TPS |   783.82 TPS |
| Average estimated cost   | $0.00008806 |  $0.00014915 |
| Total estimated cost     | $0.00158511 |  $0.00268474 |

Cost values are historical estimates calculated using the pricing configuration associated with the experiment.

They do not represent a provider invoice or a guarantee of current pricing.

## Quality evaluation methodology

The original responses received an AI-assisted rubric-based review.

The machine-readable evaluation records were reconstructed retrospectively from the original responses and documented scoring deductions.

Each satisfied evaluation criterion receives one point.

```text
Response score = Satisfied criteria / Total criteria
```

Each category score is the average of its three response scores.

```text
Category score = Sum of response scores / Repetitions
```

Each category contributes equally to the final quality score.

```text
Overall score = Sum of category scores / Number of categories
```

Rounding is applied when displaying the final percentages.

### Understanding a review record

Example:

```json
{
  "modelId": "openai/gpt-oss-20b",
  "promptId": "explanation",
  "round": 2,
  "passed": [false, true, true, true],
  "comment": "Synchronous work can still block the main thread."
}
```

The boolean values correspond to the ordered evaluation criteria associated with the prompt.

In this example, three of four criteria were satisfied.

The resulting response score is 75%.

## Recorded quality scores

| Category               | GPT-OSS 20B | GPT-OSS 120B |
| ---------------------- | ----------: | -----------: |
| Factual Accuracy       |     100.00% |      100.00% |
| Mathematical Reasoning |     100.00% |      100.00% |
| Technical Explanation  |      83.33% |       91.67% |
| Code Generation        |      80.00% |       80.00% |
| Debugging              |      88.89% |      100.00% |
| Instruction Following  |     100.00% |      100.00% |
| **Overall**            |  **92.04%** |   **95.28%** |

## Evaluation limitations

- The benchmark contains a small number of observations.
- The original quality evaluation was AI-assisted.
- Generated JavaScript functions were reviewed statically.
- Generated functions were not executed during the original quality review.
- Some evaluation criteria involve subjective judgment.
- The quality analysis script calculates scores from existing review decisions.
- The script does not independently judge the generated responses.
- Different reviewers may reasonably reach different conclusions.

Readers are encouraged to inspect individual responses and experiment with their own scoring decisions.

## What can be reproduced?

| Activity                                               | Supported offline |
| ------------------------------------------------------ | ----------------- |
| Inspect recorded responses                             | Yes               |
| Calculate latency statistics                           | Yes               |
| Calculate token usage statistics                       | Yes               |
| Aggregate recorded cost estimates                      | Yes               |
| Inspect individual scoring decisions                   | Yes               |
| Recalculate quality scores                             | Yes               |
| Generate identical live model responses                | No                |
| Recreate historical provider infrastructure conditions | No                |

The dataset supports reproducible analysis of recorded observations.

New inference requests may produce different responses, token counts and timing measurements.

---

[Return to the model comparison experiment](../README.md)
