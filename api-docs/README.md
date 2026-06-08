# Apify API Documentation

> Ultra-detailed reference for the **Apify API** — the HTTP API behind the world's largest web-scraping and automation platform. Search 5,000+ **Actors** in the Apify Store, **run** them, and pull structured results from **datasets** and **key-value stores**.

Apify is a serverless cloud platform for web scraping, crawling, and browser automation. Reusable programs called **Actors** take a JSON input, run in the cloud, and write their output to a **dataset** (tabular rows) and a **key-value store** (files/records). The Apify API lets your code search the public **Store**, start runs (synchronously or asynchronously), poll run status, and fetch results in JSON / CSV / XLSX / and more — all over a single bearer-token-authenticated JSON HTTP API. This documentation covers the live HTTP API at `https://api.apify.com/v2`, the official `apify-client` SDKs (Python + JS/TS), runnable examples in cURL / Python / JavaScript / TypeScript, agent-integration patterns (including an MCP server), and production guidance.

## What is in here

| Section | Contents |
|---------|----------|
| [00 — Overview](00-overview/01-what-is-apify.md) | What Apify is, core use cases, API design & auth, the Actor/run/dataset object model, the Store |
| [01 — Getting started](01-getting-started/01-create-account-and-token.md) | Create an account & token, authenticate, your first run, env vars, pricing & compute units |
| [02 — API reference](02-api-reference/01-store-search.md) | Store search, Actors, runs (async/sync), datasets, key-value stores, queues, tasks, webhooks, schedules, builds, pagination, errors, all endpoints |
| [03 — Code examples](03-code-examples/01-curl-examples.md) | cURL, Python (`apify-client`), JavaScript (`apify-client` + fetch), TypeScript, official SDK, Node backend |
| [04 — Agent integrations](04-agent-integrations/01-llm-agent-tool.md) | Apify as an LLM tool, web scraping for RAG, popular Actors, MCP server |
| [05 — Production patterns](05-production-patterns/01-async-runs-and-webhooks.md) | Async runs & webhooks, rate limits & retries, cost control, security & tokens |
| [06 — Recipes](06-recipes/01-scrape-instagram-hashtag.md) | Scrape Instagram, Google Maps, run-and-poll, fetch dataset items, schedule a scraper |
| [07 — Reference](07-reference/01-glossary.md) | Glossary, FAQ, troubleshooting, Actor cheatsheet, links |

## Quick facts

| Property | Value |
|----------|-------|
| Base URL | `https://api.apify.com/v2` |
| Auth (recommended) | `Authorization: Bearer $APIFY_API_KEY` |
| Auth (alternative) | `?token=<token>` query parameter |
| Token prefix | `apify_api_...` |
| Get a token | [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations) |
| Response envelope | Most endpoints wrap data in `{ "data": ... }`; **dataset item endpoints return a raw array** |
| Actor id (path form) | `username~actor-name` (tilde), e.g. `apify~instagram-scraper`; bare 17-char id also works |
| Run statuses | `READY` → `RUNNING` → `SUCCEEDED` / `FAILED` / `ABORTED` / `TIMED-OUT` |
| Pagination | `offset` / `limit` (+ `desc`); KV-store keys use `exclusiveStartKey` |
| Rate limit | ~30 req/s per resource by default (higher for some); `429` with rate-limit headers |
| Official SDKs | Python `apify-client`, JavaScript/TypeScript `apify-client` |
| MCP server | Official `@apify/actors-mcp-server`; plus the AgentiLab `apify-mcp` (8 tools) |

## The 30-second example

Run a scraper **synchronously** and get the rows back in one request:

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 5 }'
```

```json
[
  { "id": "...", "type": "Image", "caption": "...", "url": "https://www.instagram.com/p/...", "likesCount": 1234 }
]
```

> **Note:** The Actor id in the path uses a **tilde** (`apify~instagram-hashtag-scraper`), not the slash you see in the Console UI (`apify/instagram-hashtag-scraper`).

## Mental model in one paragraph

You **find** an Actor (in the Store, or one you own), **run** it with a JSON input, and **read** its output. A run always produces a default **dataset** (the scraped rows), a default **key-value store** (the `INPUT`, the `OUTPUT`, and any saved files), and a default **request queue**. Runs are asynchronous by default — you poll `GET /actor-runs/{runId}` until `status` is terminal — but for short jobs you can use the **synchronous** `run-sync-get-dataset-items` endpoint and receive the rows immediately.

## Fetchable raw docs

Every file here is available as raw Markdown for agents at:

```
https://www.agentilab.ai/fetch/apify/api-docs/<path>
```

For example: `https://www.agentilab.ai/fetch/apify/api-docs/02-api-reference/04-run-sync.md`
