---
title: Apify MCP Server
featured: true
---

# Apify MCP Server

> **One API token. One protocol. The world's largest web-scraping library.**
> The Apify MCP server lets any MCP-capable agent (Claude Desktop, Claude Code, Cursor, and other clients) discover and run **Apify Actors** — pre-built scrapers for Instagram, Google, Amazon, Maps, and thousands of other sites — search the Store, run an Actor and get the scraped data back, manage async runs, and read datasets, through a single typed interface, with automatic retries and strict token redaction.

This server speaks the **Model Context Protocol (MCP)** over **stdio**. It is a standalone **Node.js** package (`apify-mcp`, Node ≥ 18, built on `@modelcontextprotocol/sdk` + `zod`) that wraps the Apify REST API (`https://api.apify.com/v2`) and exposes **8 tools** an agent can call directly to find, run, and harvest the output of Apify Actors.

---

## What it does

[Apify](https://apify.com) is a cloud platform for web scraping and automation. Its **Store** holds thousands of ready-made **Actors** — serverless cloud programs that scrape a site or perform a task and write their results to a **dataset**. Instead of wiring up an HTTP client, the API token, run polling, dataset pagination, retries, and redaction yourself, the MCP server brings the whole Apify surface *inside your agent*:

- **Find a tool** — `apify_search_actors` searches the public Store for an Actor that scrapes the site you care about.
- **Read the schema** — `apify_get_actor` returns an Actor's details and a reference to its **input schema** so you build a valid input before running.
- **Scrape now (sync)** — `apify_run_actor` **runs an Actor synchronously and returns the scraped dataset items** in one call. The headline tool.
- **Scrape big (async)** — `apify_start_actor` starts a run and returns immediately; `apify_get_run` polls its status; `apify_get_dataset_items` fetches the results when it finishes.
- **History** — `apify_list_runs` lists your recent Actor runs and their statuses.
- **Reach anything** — `apify_request`, a generic passthrough to *any* Apify endpoint (users, key-value stores, tasks, webhooks, schedules).

### Key feature

> **The entire Apify Store — search, run, and harvest results — behind ONE API token, with a synchronous "run and get the data" tool, typed errors, and token redaction. Pick sync for quick scrapes; pick async for long jobs.**

---

## The #1 decision — synchronous vs. asynchronous

> **`apify_run_actor` runs the Actor and BLOCKS until it finishes, returning the scraped dataset items directly.** It is the right choice for quick scrapes that finish within a few minutes. The synchronous endpoint has a hard **300-second** server-side cap (`408 Request Timeout` if exceeded). For long-running jobs, use **`apify_start_actor`** (returns immediately) → poll with **`apify_get_run`** → fetch with **`apify_get_dataset_items`**. Choosing the wrong mode is the single most common mistake — read [Agent Usage](docs/06-agent-usage.md).

---

## MCP vs. Skill

This package ships in two complementary forms. Use both together.

| Aspect | **MCP Server** (this doc) | **Agent Skill** |
|--------|---------------------------|-----------------|
| What it is | A running process exposing 8 callable tools over stdio | A markdown knowledge file teaching an agent *how* to scrape with Apify well |
| Provides | Live API access (search, run, poll, datasets, generic) | Workflows, sync-vs-async decisions, Actor selection, cost discipline, error recipes |
| Runtime | Node.js process launched by the MCP client | No process — read by the agent as guidance |
| When | You need the agent to actually call Apify | You want the agent to reason about *which* Actor, *how* to run it cheaply, *what to do on error* |
| Location | `content/apify/mcp/` | `content/apify/skill/` |

The MCP server is the **hands**; the skill is the **playbook**.

---

## The 8 tools

| # | Tool | Arguments | Mapped endpoint | Purpose |
|---|------|-----------|-----------------|---------|
| 1 | `apify_search_actors` | `search`, `category?`, `limit?`, `offset?`, `sortBy?` | `GET /store` | Find Actors in the public Store |
| 2 | `apify_get_actor` | `actorId` | `GET /acts/{actorId}` | Actor details + input-schema reference |
| 3 | `apify_run_actor` | `actorId`, `input`, `timeout?`, `memory?`, `maxItems?`, `format?` | `POST /acts/{actorId}/run-sync-get-dataset-items` | **Run synchronously and return the scraped items** |
| 4 | `apify_start_actor` | `actorId`, `input`, `timeout?`, `memory?`, `build?`, `waitForFinish?` | `POST /acts/{actorId}/runs` | Start a run, return immediately (async) |
| 5 | `apify_get_run` | `runId` | `GET /actor-runs/{runId}` | Run status + `defaultDatasetId` |
| 6 | `apify_get_dataset_items` | `datasetId`, `offset?`, `limit?`, `fields?`, `clean?`, `format?` | `GET /datasets/{datasetId}/items` | Read dataset items (paginated) |
| 7 | `apify_list_runs` | `limit?`, `offset?`, `desc?`, `status?` | `GET /actor-runs` | List your recent runs |
| 8 | `apify_request` | `method?`, `path`, `body?` | *any endpoint* | Generic escape hatch (users, KV stores, tasks, webhooks) |

See [Tools Reference](docs/03-tools-reference.md) for full schemas, output shapes, and example I/O.

---

## Install

Install directly from AgentiLab. **No `git clone` required.**

### Option A — Prebuilt single-file bundle (Node only, recommended)

The fastest path. Downloads one self-contained ES module that needs only Node.js 18+.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/apify.mjs -o apify-mcp.mjs
# Run with:
APIFY_API_KEY=apify_api_your-token node apify-mcp.mjs
```

### Option B — One-command installer

```bash
curl -fsSL https://www.agentilab.ai/fetch/apify/install.sh | bash
```

The installer fetches the package, installs dependencies if needed, and prints the path to run. Full walkthrough in [Installation](docs/01-installation.md).

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `APIFY_API_KEY` | **Yes** | — | Your Apify API token (starts with `apify_api_`). Sent as `Authorization: Bearer <token>`. Create one at <https://console.apify.com/settings/integrations> |
| `APIFY_API_BASE_URL` | No | `https://api.apify.com/v2` | API base URL (proxy / gateway override). Includes the `/v2` path |
| `APIFY_TIMEOUT_MS` | No | `120000` | Per-request client timeout in milliseconds |
| `APIFY_MAX_RETRIES` | No | `3` | Retry attempts for `429`/`5xx`/timeout/network |
| `LOG_LEVEL` | No | `info` | Logging verbosity (`debug`, `info`, `warn`, `error`) |

> Never hardcode your token in source or config that lands in version control. Use the placeholder `apify_api_your-token` and inject the real value via your client's secret store. See [Security](docs/04-security.md).

---

## Claude Desktop config

Add this to your `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "apify": {
      "command": "node",
      "args": ["/absolute/path/to/apify-mcp.mjs"],
      "env": { "APIFY_API_KEY": "apify_api_your-token" }
    }
  }
}
```

A ready-to-edit copy lives at [`examples/claude-desktop-config.json`](examples/claude-desktop-config.json).

---

## Example tool calls

### Find an Actor

```json
{
  "name": "apify_search_actors",
  "arguments": { "search": "instagram", "limit": 5 }
}
```

Returns matching Actors from the Store (e.g. `apify/instagram-scraper`, `apify/instagram-hashtag-scraper`).

### Run it and get the data (synchronous)

```json
{
  "name": "apify_run_actor",
  "arguments": {
    "actorId": "apify/instagram-hashtag-scraper",
    "input": { "hashtags": ["webscraping"], "resultsType": "posts", "resultsLimit": 5 }
  }
}
```

> This **blocks** until the run finishes and returns the scraped dataset items directly. For long jobs, use `apify_start_actor` + `apify_get_run` + `apify_get_dataset_items`. See the [scrape example](examples/scrape-example.md).

---

## Critical concepts (read these)

- **Sync vs. async.** `apify_run_actor` blocks and returns items (quick scrapes, ≤ 300 s). `apify_start_actor` + `apify_get_run` + `apify_get_dataset_items` for long jobs.
- **Read the input schema first.** Call `apify_get_actor` to learn an Actor's exact input fields and required parameters before running. Every Actor has a different input shape.
- **Runs cost money.** Each run consumes **platform usage** — compute units, data transfer, proxy, storage operations — billed to your account. Set `maxItems`, `timeout`, and `memory`, and test on a small scope first.
- **The `username~actor-name` id form.** The API path uses a tilde (`apify~instagram-scraper`); the server auto-converts the friendlier `username/actor-name` (`apify/instagram-scraper`) for you.
- **Every run produces a dataset and a key-value store** (even if empty). Scraped items go to the **default dataset** (`defaultDatasetId`).

---

## Security — token redaction

The server treats your `APIFY_API_KEY` as a secret:

- It **redacts** the token from logs and error messages, so the `apify_api_` value never leaks into transcripts.
- The token is read only from the `APIFY_API_KEY` environment variable — never accepted as a tool argument.
- **All** tool output passes through redaction, so even a generic `apify_request` response cannot echo the token.

Details in [Security](docs/04-security.md).

---

## Troubleshooting (quick)

| Symptom | Likely cause | Fix |
|---------|-------------|-----|
| `401` unauthorized | Missing/invalid `APIFY_API_KEY` | Set a valid `apify_api_` token |
| `404` not found | Wrong `actorId` / `runId` / `datasetId` | Check the id; use `username/actor-name` form |
| `400` invalid input | Input doesn't match the Actor's schema | Call `apify_get_actor` and match the input fields |
| `408` / sync timeout | `apify_run_actor` exceeded ~300 s | Switch to `apify_start_actor` + poll |
| `429` rate limited | Too many requests | Server retries with backoff; slow down |
| Empty dataset | Run produced no items, or wrong `datasetId` | Check `apify_get_run` status; use `defaultDatasetId` |

Full guide: [Troubleshooting](docs/08-troubleshooting.md).

---

## Documentation map

- [01 — Installation](docs/01-installation.md)
- [02 — Configuration](docs/02-configuration.md)
- [03 — Tools Reference](docs/03-tools-reference.md) *(featured)*
- [04 — Security](docs/04-security.md)
- [05 — Error Handling](docs/05-error-handling.md)
- [06 — Agent Usage](docs/06-agent-usage.md)
- [07 — Production Deployment](docs/07-production-deployment.md)
- [08 — Troubleshooting](docs/08-troubleshooting.md)
- Examples: [scrape](examples/scrape-example.md) · [async run](examples/async-run-example.md) · [dataset items](examples/dataset-items-example.md)

> Verification needed: confirm current endpoints, input shapes, and rate limits with <https://docs.apify.com>.
