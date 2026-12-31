---
title: Questions in plain language
description: Let people ask for a list or a report in their own words. A language model picks the request; your API runs it with the permissions of the person who asks.
---

Choose a provider in the config and generate:

```yaml
ai:
  provider: anthropic   # or openai-compatible
```

Then set the key in the environment:

```sh
AI_API_KEY=...
```

Without a key the application runs, and the route answers 503.

## Asking

```sh
curl -X POST "$API/api/ask" -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"question": "How many products are there per category?", "timeZone": "Asia/Colombo"}'
```

| Field of the answer | What it is |
|---|---|
| `answerable` | `false` when no list or report fits the question |
| `note` | how the question was understood, or why it cannot be answered |
| `request` | the request that gives the same result without a model |
| `result` | what that request answers |

Show the `note` and the `request` to people. A model can misread a question, and this is how they see it.

## What the model can do

The model only chooses one read request: a list, an [aggregate](/project/rest-api/#aggregates), [trends or a pivot table](/guides/record-tools/#reports). It writes no SQL.

- The request runs as the person who asks. Their role, tenant, rows and hidden fields count as always.
- The provider gets the question, and the names of the resources and fields this person may read. It never gets a record or a result.
- Your logs hold the model, the tokens and the time of each call, never the question.

:::caution
A person can type personal data into a question, and the question goes to the provider. To keep everything on your own machines, use `openai-compatible` with a local model server.
:::

## Providers

**`anthropic`** uses the Claude API. The default model, `claude-opus-5-6`, needs an organization that allows 30 days of data retention. With zero data retention set `AI_MODEL=claude-opus-5-5`. When a safety check of the model declines by mistake, the provider asks a substitute model in the same call.

**`openai-compatible`** uses any server with the OpenAI chat completions API and JSON schemas, such as OpenAI, vLLM or Ollama. Set `AI_BASE_URL` and `AI_MODEL`; a server without sign-in needs no key.

All settings are in [environment variables](/reference/environment/#questions-in-plain-language).

## Limits

- 10 questions per person and minute, and 4 at the same time in each process. You can change both.
- One request answers a question. A calculation over two reports is not possible.
- A condition on another record ("orders of Silva") may match at most 100 records. More is an error, not a wrong number.
- MongoDB documents cannot be asked about yet, and a project with a gateway cannot use `ai` yet.
- How well a real model understands the questions has not been measured. The tests use a stand-in for the provider, so try it with your own questions first.
