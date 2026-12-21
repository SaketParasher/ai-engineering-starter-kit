# 02 — LLM API Integration

## Lab 02 — Groq REST API Integration

Learn how to integrate a Large Language Model (LLM) into a Node.js application using the Groq REST API and the native Fetch API.

This experiment demonstrates how to send a prompt to an LLM, receive an AI-generated response and inspect token usage.

## Learning Objectives

- Understand LLM API integration
- Configure environment variables
- Authenticate API requests using Bearer tokens
- Construct chat completion requests
- Handle asynchronous API calls
- Extract assistant responses
- Understand token usage
- Handle basic API errors

## Prerequisites

- Node.js 24 LTS (recommended)
- npm
- A GroqCloud account
- A Groq API key

## Technologies Used

- JavaScript
- Node.js
- Native Fetch API
- Groq REST API

No external npm dependencies are required.

## Setup

### 1. Navigate to the experiment directory

```bash
cd experiments/02-llm-api-integration
```

### 2. Create a Groq API key

Visit the [Groq Console](https://console.groq.com/keys)
and generate an API key.

### 3. Configure environment variables

Create a local environment file using the provided example.

```bash
cp .env.example .env
```

Update the configuration with your API key.

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=openai/gpt-oss-20b
GROQ_API_ORIGIN=https://api.groq.com
```

Never commit your actual API key to version control.

### 4. Run the application

```bash
npm start
```

## API Endpoint

```text
POST https://api.groq.com/openai/v1/chat/completions
```

## Example Prompt

```text
What are closures in JavaScript?
```

## Example Output

```text
--- AI Response ---

Model : openai/gpt-oss-20b

Assistant:
A closure is the pairing of a function with the lexical
environment that was in scope when that function was created.

...

Finish Reason : stop

----- Token Usages -------
Input Token: 78
Output Tokens: 1630
Total Tokens: 1708
```

Generated responses and token usage may vary between requests.

## Implementation Overview

| Function              | Responsibility                                  |
| --------------------- | ----------------------------------------------- |
| validateEnvironment() | Validate required environment variables         |
| generateResponse()    | Validate the prompt and execute the API request |
| formatResponse()      | Validate and display the API response           |

## Error Handling

This experiment includes basic handling for:

- Missing environment variables
- Invalid prompts
- Unsuccessful HTTP responses
- Invalid response structures
- Empty assistant responses

## References

- [Groq Documentation](https://console.groq.com/docs)
- [Groq API Reference](https://console.groq.com/docs/api-reference)
- [Groq Quickstart](https://console.groq.com/docs/quickstart)

## Milestone

Git tag: `lab-02-groq-rest-api`
