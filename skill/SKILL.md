---
name: apify
description: "Use the Apify API to find and run web-scraping Actors (sync or async), poll runs, and fetch dataset results, via the apify-mcp server."
---

# Apify Skill

A playbook for scraping the web with Apify: find the right Actor, read its input schema, run it (sync or async), harvest the dataset, control cost, and handle errors. Use imperative voice; follow these steps exactly.

---

## 1. Name

`apify` — skill for the Apify API and the `apify-mcp` server (one token; search the Store, run Actors, poll runs, fetch dataset results).

## 2. Purpose

Enable an agent to **scrape the web** through Apify's library of pre-built **Actors** with **one API token**: discover an Actor for the target site, run it synchronously (get data back immediately) or asynchronously (start → poll → fetch), and read the scraped results from datasets — for social media, search, maps, e-commerce, travel, and thousands of other sources.

## 3. When to use Apify

Use Apify when you need:

- **Structured data from a website** — posts, profiles, products, reviews, listings, search results, places.
- **A ready-made scraper** — the Store has thousands of Actors; one almost certainly exists for your target.
- **Scraping at scale** — async runs handle large crawls beyond the synchronous time cap.
- **No scraper to build** — Actors handle blocking, proxies, and pagination for you.

## 4. When NOT to use Apify

Use something else when:

- You need a **single page fetched once** with no structure — a plain HTTP GET is cheaper than spinning up an Actor run.
- The data is available via an **official API** that's cheaper/more reliable.
- A **legal/contractual** constraint forbids scraping the source.

## 5. Install (curl, no git clone)

The `apify-mcp` server is a standalone Node.js package (Node ≥ 18, stdio).

```bash
# Prebuilt single-file bundle (recommended)
curl -fsSL https://www.agentilab.ai/prebuilt/apify.mjs -o apify-mcp.mjs
APIFY_API_KEY=apify_api_your-token node apify-mcp.mjs

# Or one-command installer
curl -fsSL https://www.agentilab.ai/fetch/apify/install.sh | bash
```

MCP client config:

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

## 6. Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `APIFY_API_KEY` | **Yes** | Token from <https://console.apify.com/settings/integrations> (starts with `apify_api_`) |
| `APIFY_API_BASE_URL` | No | Base URL override (default `https://api.apify.com/v2`) |
| `APIFY_TIMEOUT_MS` | No | Per-request client timeout (default `120000`) |
| `APIFY_MAX_RETRIES` | No | Retries on `429`/`5xx`/timeout/network (default `3`) |

Never put the real token in tracked files; use `apify_api_your-token`.

## 7. Operations (8 tools)

| Tool | Use it to |
|------|-----------|
| `apify_search_actors` | Find an Actor in the Store (start here) |
| `apify_get_actor` | **Read an Actor's input schema before running** |
| `apify_run_actor` | **Run synchronously and get the scraped items** (primary tool) |
| `apify_start_actor` | Start a long run, return immediately (async) |
| `apify_get_run` | Poll a run's status + get `defaultDatasetId` |
| `apify_get_dataset_items` | Fetch the scraped results (paginated) |
| `apify_list_runs` | List recent runs / recover ids |
| `apify_request` | Call any other endpoint (users, KV stores, tasks, webhooks) |

## 8. Choosing an Actor

- **Search the Store first** with `apify_search_actors` and broad keywords (the platform name).
- **Prefer** Actors with high usage (`totalUsers`), good ratings, and an **official/reputable** author.
- Popular defaults: `apify/instagram-scraper`, `apify/instagram-hashtag-scraper`, `compass/crawler-google-places`, `apify/google-search-scraper`, `apify/web-scraper`.
- X defaults: `xquik/x-tweet-scraper` for posts and `xquik/x-follower-scraper` for public relationships.
- **Don't reinvent** — assume a relevant Actor already exists.

## 9. Read the input schema first (CRITICAL)

- Every Actor has a **different** `input`. Call `apify_get_actor` to learn the required fields and types **before** running.
- Match field names and types exactly (e.g. `hashtags` is an **array**).
- Running blind → `400` validation error.

## 10. Sync vs. async (THE key decision)

- **Sync** (`apify_run_actor`) — blocks and returns items directly. Use for **quick scrapes** that finish in ≤ ~300 s. The sync endpoint has a hard **300-second** cap (`408` if exceeded).
- **Async** (`apify_start_actor` → `apify_get_run` → `apify_get_dataset_items`) — start, poll until `SUCCEEDED`, then fetch. Use for **long/large jobs**.
- If a sync call returns `408`, the run keeps going — recover it via `apify_list_runs` + `apify_get_dataset_items`.

## 11. The scrape workflow

1. **Find** the Actor: `apify_search_actors` (broad keywords).
2. **Read** its schema: `apify_get_actor`.
3. **Run** it: `apify_run_actor` (sync) or `apify_start_actor` (async).
4. **Poll** (async only): `apify_get_run` until terminal.
5. **Fetch** (async / paging): `apify_get_dataset_items` from `defaultDatasetId`.
6. **Report** the Actor, run id, item count, and a summary.

## 12. Cost control (CRITICAL)

- Runs consume **billable platform usage** (compute units, data transfer, proxy, storage).
- **Cap items** — set `maxItems` and the Actor's own limit (`resultsLimit`).
- **Cap time/memory** — set `timeout` (s) and `memory` (MB).
- **Test small** — run a few items first, confirm the output, then scale.
- **Reuse datasets** — fetch existing results by id instead of re-running.
- Inspect `stats.computeUnits` from `apify_get_run`.

## 13. Reliability

- Let the server **retry** `429`/`5xx`/timeout/network with backoff.
- Raise `APIFY_TIMEOUT_MS` for slow sync runs — or go async.
- Poll `apify_get_run` with a delay; don't hammer.

## 14. Error handling

| Code / case | Reaction |
|-------------|----------|
| `401` | Fix `APIFY_API_KEY`; do not retry blindly |
| `400` validation | Input doesn't match schema — `apify_get_actor`, fix `input`, retry |
| `404` | Wrong `actorId`/`runId`/`datasetId`; use `username/actor-name` |
| `408` sync timeout | Switch to async (`apify_start_actor` + poll) or narrow scope |
| `429` rate limit | Back off; let server retries run |
| `timeout` | Raise `APIFY_TIMEOUT_MS`; or go async |

## 15. Security

- **Never expose the API token** in output, logs, or files. The server redacts it; you must too.
- A leaked token can **spend money** (runs cost usage) — treat it as a financial secret.
- Use a per-app/scoped token; keep secret-bearing config out of version control.

## 16. The `username~actor-name` id form

- The REST path uses a **tilde** (`apify~instagram-scraper`); pass the readable **slash** form (`apify/instagram-scraper`) and the server converts it.
- You may also use the opaque Actor id where the API accepts one.

## 17. Agent checklist

- [ ] Searched the Store and chose a reputable Actor.
- [ ] Read the input schema with `apify_get_actor` before running.
- [ ] Chose sync vs. async correctly (sync ≤ ~300 s).
- [ ] Capped cost (`maxItems` / `resultsLimit` / `timeout` / `memory`).
- [ ] Polled async runs politely; fetched from `defaultDatasetId`.
- [ ] Handled `400`/`401`/`404`/`408`/`429`.
- [ ] Did not expose the token.
- [ ] Reported Actor + run id + item count.

## 18. Example workflows

- **Find an Actor:** [recipes/find-an-actor.md](recipes/find-an-actor.md)
- **Scrape with an Actor (sync):** [recipes/scrape-with-an-actor.md](recipes/scrape-with-an-actor.md)
- **Async run and poll:** [recipes/async-run-and-poll.md](recipes/async-run-and-poll.md)
- **Fetch results:** [recipes/fetch-results.md](recipes/fetch-results.md)
- **Scrape X with Xquik:** [recipes/scrape-x-with-xquik.md](recipes/scrape-x-with-xquik.md)

## 19. Common mistakes

| Mistake | Fix |
|---------|-----|
| Running an Actor without reading its schema | `apify_get_actor` first; match the `input` |
| Using sync for a huge crawl | Use async; sync caps at ~300 s |
| Retrying a `400` unchanged | Fix the `input` to match the schema |
| Polling in a tight loop | Sleep/back off between `apify_get_run` calls |
| Scraping with no item cap | Set `maxItems`/`resultsLimit` — runs cost money |
| Guessing a dataset id | Use the run's `defaultDatasetId` |
| Exposing the token | Never print it |

## 20. Maintenance

- The Store changes; re-discover Actors rather than hardcoding ids.
- Rotate the token if it may have leaked.
- Re-read [reference/best-practices.md](reference/best-practices.md) when behavior drifts.

> Verification needed: confirm current Actors, endpoints, and the sync cap with <https://docs.apify.com>.
