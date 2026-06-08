# MCP Server Integration

> Two MCP options for Apify: the **AgentiLab `apify-mcp`** server (a single prebuilt Node file, 8 focused tools) and Apify's **official** `@apify/actors-mcp-server`. Both let MCP-aware agents search, run, and read Actors.

## What MCP gives you

The Model Context Protocol lets an LLM client (Claude Desktop, Cursor, your own agent) call tools over a standard interface. An Apify MCP server exposes search/run/fetch as tools so the model can scrape the live web without you writing glue per Actor.

---

## Option A — AgentiLab `apify-mcp` (recommended here)

A self-contained Node (TypeScript) server distributed as a single `.mjs` file. No git clone, no build step.

### Install

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/apify.mjs -o apify-mcp.mjs
```

### Configure

The server reads your token from the `APIFY_API_KEY` environment variable.

```bash
export APIFY_API_KEY="apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
node apify-mcp.mjs
```

### Add to an MCP client (Claude Desktop / Cursor style)

```json
{
  "mcpServers": {
    "apify": {
      "command": "node",
      "args": ["/absolute/path/to/apify-mcp.mjs"],
      "env": { "APIFY_API_KEY": "apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" }
    }
  }
}
```

### The 8 tools

| Tool | Maps to | Purpose |
|------|---------|---------|
| `apify_search_actors` | `GET /store` | Search the public Store for Actors |
| `apify_get_actor` | `GET /acts/{id}` | Fetch an Actor's detail + default run options |
| `apify_run_actor` | `POST /acts/{id}/run-sync-get-dataset-items` | Run **synchronously** and return dataset items |
| `apify_start_actor` | `POST /acts/{id}/runs` | Start a run **asynchronously**, return the run id |
| `apify_get_run` | `GET /actor-runs/{runId}` | Poll a run's status/stats |
| `apify_get_dataset_items` | `GET /datasets/{id}/items` | Fetch rows from a dataset (with `fields`, `limit`, `clean`) |
| `apify_list_runs` | `GET /actor-runs` | List recent runs (filter by status) |
| `apify_request` | any endpoint | Escape hatch: arbitrary authenticated API call |

### Tool details

**`apify_search_actors`** — args: `search`, `category?`, `limit?`, `sortBy?`. Returns id, name, username, stats, rating.

**`apify_get_actor`** — args: `actorId` (slash or tilde). Returns `defaultRunOptions`, `exampleRunInput`.

**`apify_run_actor`** — args: `actorId`, `input` (JSON), `maxItems?`, `timeout?`, `memory?`, `fields?`. Blocks (≤300s) and returns the items array. The primary tool for short scrapes.

**`apify_start_actor`** — args: `actorId`, `input`, `maxItems?`, `timeout?`, `memory?`. Returns `{ runId, defaultDatasetId, status }` immediately for long jobs.

**`apify_get_run`** — args: `runId`. Returns status, dataset/KV ids, stats, cost. Poll until terminal.

**`apify_get_dataset_items`** — args: `datasetId`, `limit?`, `offset?`, `fields?`, `clean?`, `format?`.

**`apify_list_runs`** — args: `limit?`, `desc?`, `status?`.

**`apify_request`** — args: `method`, `path`, `query?`, `body?`. For anything the dedicated tools don't cover (webhooks, schedules, KV records).

### Typical agent flow

```
apify_search_actors("instagram hashtag")   → pick apify/instagram-hashtag-scraper
apify_get_actor("apify/instagram-hashtag-scraper")  → learn input shape
apify_run_actor(actorId, { hashtags: ["puppies"], resultsLimit: 20 }, maxItems=20)  → rows
```

For long jobs:

```
apify_start_actor(...) → runId
apify_get_run(runId)   → poll until SUCCEEDED
apify_get_dataset_items(defaultDatasetId, { fields: "url,likesCount" })
```

> **Note:** `apify_run_actor` inherits the 300-second synchronous cap. For anything longer, use `apify_start_actor` + `apify_get_run` + `apify_get_dataset_items`.

---

## Option B — Official `@apify/actors-mcp-server`

Apify ships its own MCP server that can expose **any** Store Actor as a tool dynamically, plus Actor discovery. Run it with `npx`:

```json
{
  "mcpServers": {
    "apify-official": {
      "command": "npx",
      "args": ["-y", "@apify/actors-mcp-server"],
      "env": { "APIFY_TOKEN": "apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" }
    }
  }
}
```

There is also a **hosted** MCP endpoint at `https://mcp.apify.com` (token via header) for clients that connect to remote MCP servers.

| | AgentiLab `apify-mcp` | Official `@apify/actors-mcp-server` |
|---|---|---|
| Delivery | Single prebuilt `.mjs` (curl, no clone) | `npx` / hosted at `mcp.apify.com` |
| Tools | 8 fixed, API-shaped | Dynamic per-Actor tools + discovery |
| Env var | `APIFY_API_KEY` | `APIFY_TOKEN` |
| Best for | Predictable, scoped agent surface | Exposing arbitrary Actors as tools |

> **Tip:** Use the AgentiLab server when you want a small, stable tool set you control; use the official one when you want the model to call many different Actors as first-class tools.

Continue to [Async runs & webhooks](../05-production-patterns/01-async-runs-and-webhooks.md).
