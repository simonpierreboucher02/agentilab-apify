# FAQ

> Quick answers to the questions that come up most when using the Apify API.

## Getting started

**What's the base URL?**
`https://api.apify.com/v2`.

**How do I authenticate?**
`Authorization: Bearer $APIFY_API_KEY` (recommended) or `?token=<token>`. Tokens start with `apify_api_` and come from [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations).

**Why does my Actor id return 404?**
You probably used a slash. In API URLs use a **tilde**: `apify~instagram-scraper`, not `apify/instagram-scraper`. (The SDKs accept the slash form and convert it for you.)

## Running Actors

**Sync or async — which should I use?**
Sync (`run-sync-get-dataset-items`) for short jobs (< 5 min) — you get rows in one call. Async (`POST /acts/{id}/runs`) + poll/webhook for long jobs.

**What's the time limit on the sync endpoint?**
A hard **300 seconds**; beyond that you get HTTP `408`. Use async.

**How do I pass input to an Actor?**
The **request body** of the run endpoint *is* the Actor's input JSON.

**How do I know what input fields an Actor accepts?**
Read `exampleRunInput` from `GET /acts/{id}`, the Actor's Store README, or the build's `inputSchema` from `GET /actor-builds/{buildId}`.

**Can I run a public Store Actor with my token?**
Yes — the run is billed to your account. All API calls require a valid token.

## Results

**Where are my results?**
In the run's **dataset** (`defaultDatasetId`). Fetch with `GET /datasets/{id}/items` — it returns a **raw array** (no `data` wrapper).

**Why is the response not wrapped in `data`?**
Dataset item endpoints (and `run-sync-get-dataset-items`) return a raw array by design. Almost everything else uses `{ "data": ... }`.

**What formats can I export?**
`json`, `jsonl`, `csv`, `xlsx`, `xml`, `html`, `rss` via `?format=`.

**How do I get only some fields?**
`?fields=url,title` (allowlist) or `?omit=...` (denylist), plus `?clean=1` to drop empty/hidden fields.

**What is the OUTPUT record?**
A single optional result an Actor saves to its key-value store. Read it via `/key-value-stores/{id}/records/OUTPUT` or `run-sync`.

## Cost

**How am I billed?**
Compute units (≈ memoryGB × runtimeHours) plus any Actor monetization (per-result, per-event, or monthly rental).

**How do I cap cost?**
`maxItems` (results), `maxTotalChargeUsd` (money), `timeout` (time), `memory` (CU rate), and Actor input scope.

**How do I see what a run cost?**
`GET /actor-runs/{id}` → `data.usageTotalUsd` and `data.stats.computeUnits`.

## Limits & errors

**What are the rate limits?**
~30 requests/second per resource by default (higher for some endpoints / plans). `429` returns rate-limit headers and `Retry-After`.

**What does an error look like?**
`{ "error": { "type": "...", "message": "..." } }` with a non-2xx status.

**Is it safe to retry a failed run start?**
Retry reads freely. Be careful retrying `POST /runs` — it can start a second (billed) run. Check `runs?limit=1&desc=true` first.

## Tooling

**Is there an SDK?**
Yes: `apify-client` for Python (`from apify_client import ApifyClient`) and JS/TS (`import { ApifyClient } from 'apify-client'`).

**Is there an MCP server?**
Yes — the official `@apify/actors-mcp-server` and the AgentiLab `apify-mcp` (8 tools). See [MCP server integration](../04-agent-integrations/04-mcp-server-integration.md).

Continue to [Troubleshooting](03-troubleshooting.md).
