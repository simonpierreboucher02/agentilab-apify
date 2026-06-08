# 06 — Agent Usage

How an autonomous agent (Claude, Cursor, etc.) should use the Apify MCP server to **scrape the web**: find the right Actor, read its input schema, run it cheaply, choose sync vs. async, harvest the dataset, and handle errors.

---

## Core loop (find → read schema → run → harvest)

1. **Find an Actor** — call `apify_search_actors` with broad keywords. There's almost certainly an Actor for the site/data you want. Prefer high-usage, well-rated, official/reputable Actors.
2. **Read the input schema** — call `apify_get_actor` to learn the Actor's exact input fields, required parameters, and defaults. **Never run blind.**
3. **Choose sync or async:**
   - **Sync** (`apify_run_actor`) for quick scrapes — it blocks and returns the items directly (≤ ~300 s).
   - **Async** (`apify_start_actor` → `apify_get_run` → `apify_get_dataset_items`) for long jobs.
4. **Run cheaply** — set `maxItems` / `resultsLimit`, `timeout`, and `memory`. Runs cost platform usage.
5. **Harvest** — for sync, you already have the items. For async, poll until `SUCCEEDED`, then read `defaultDatasetId`.
6. **Report** — summarize what you scraped, the Actor used, the run id, and item count.

> The golden rules: **(1) find an existing Actor first**; **(2) read the input schema before running**; **(3) sync for quick scrapes, async for long jobs**; **(4) every run costs money — cap it**.

---

## Decision flow

```mermaid
flowchart TD
    A[Scrape task arrives] --> B[apify_search_actors<br/>broad keywords]
    B --> C[apify_get_actor<br/>read input schema]
    C --> D{Quick scrape<br/>or long job?}
    D -- "Quick (<= ~300s)" --> E[apify_run_actor<br/>blocks, returns items]
    D -- "Long job" --> F[apify_start_actor<br/>returns runId]
    F --> G[apify_get_run<br/>poll status]
    G --> H{status == SUCCEEDED?}
    H -- No, still RUNNING --> G
    H -- Yes --> I[apify_get_dataset_items<br/>defaultDatasetId]
    E --> J{error?}
    I --> K[Report items + Actor + runId]
    J -- "400 validation" --> L[apify_get_actor;<br/>fix input; retry]
    J -- "408 timeout" --> F
    J -- "401" --> M[Fix APIFY_API_KEY]
    J -- No --> K
```

---

## Calling each tool

### `apify_search_actors` — discovery (start here)

```json
{ "name": "apify_search_actors", "arguments": { "search": "instagram", "limit": 5 } }
```

- Use **broad** keywords (the platform name) — `instagram`, not `instagram hashtag posts scraper`.
- Prefer Actors with high `totalUsers`, good ratings, and an official/reputable author.

### `apify_get_actor` — read the input schema (before running)

```json
{ "name": "apify_get_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper" } }
```

- Learn the **required** fields and their types. Each Actor's `input` is different.
- For `apify/instagram-hashtag-scraper`: `hashtags` (required array), `resultsType` (`posts`/`reels`/`stories`), `resultsLimit` (int).

### `apify_run_actor` — quick scrape (sync, returns items)

```json
{
  "name": "apify_run_actor",
  "arguments": {
    "actorId": "apify/instagram-hashtag-scraper",
    "input": { "hashtags": ["webscraping"], "resultsType": "posts", "resultsLimit": 5 },
    "maxItems": 5
  }
}
```

- **Blocks** until done, returns the dataset items directly. Best for scrapes that finish in a few minutes.
- Cap with `maxItems` and the Actor's own limit field. Set `timeout`/`memory` if needed.

### `apify_start_actor` + `apify_get_run` + `apify_get_dataset_items` — long job (async)

```json
{ "name": "apify_start_actor", "arguments": { "actorId": "apify/instagram-scraper", "input": { "search": "nasa", "searchType": "hashtag", "resultsLimit": 1000 } } }
```

Take `data.id` (runId) and poll:

```json
{ "name": "apify_get_run", "arguments": { "runId": "HG7ML7M8z78Ye7M5p" } }
```

When `status` is `SUCCEEDED`, fetch from `defaultDatasetId`:

```json
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "limit": 100, "clean": true } }
```

Page with `offset` + `limit` until you get fewer than `limit` items.

### `apify_list_runs` — history / recovery

```json
{ "name": "apify_list_runs", "arguments": { "limit": 10, "status": "SUCCEEDED" } }
```

Recover a `runId`/`defaultDatasetId` you didn't keep, or audit recent runs.

### `apify_request` — everything else

```json
{ "name": "apify_request", "arguments": { "method": "GET", "path": "/users/me" } }
```

Default `method` is `GET`. Use it for your user, key-value store records, tasks, webhooks, schedules, or aborting a run.

---

## Polling pattern (async)

```python
import time

run = apify_start_actor(actorId="apify/instagram-scraper", input={...})
run_id = run["data"]["id"]

while True:
    r = apify_get_run(runId=run_id)["data"]
    status = r["status"]
    if status in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
        break
    time.sleep(5)            # back off; don't hammer

if status == "SUCCEEDED":
    items, offset = [], 0
    while True:
        page = apify_get_dataset_items(datasetId=r["defaultDatasetId"], offset=offset, limit=100)
        items.extend(page)
        if len(page) < 100:
            break
        offset += 100
```

---

## Example agent prompts

> "Find an Actor that scrapes Instagram hashtags, read its input schema, then scrape 5 recent posts for #webscraping and summarize them. Use `apify_search_actors`, `apify_get_actor`, then `apify_run_actor` synchronously."

> "Scrape 1000 Google Maps results for 'coffee shops in Berlin'. This will take a while, so start it async with `apify_start_actor` on `compass/crawler-google-places`, poll `apify_get_run` until SUCCEEDED, then page the results with `apify_get_dataset_items`."

> "My `apify_run_actor` call returned a 400 — the input didn't validate. Call `apify_get_actor` to see the required fields, fix the input, and retry."

> "List my last 10 successful runs and fetch the dataset from the most recent one. Use `apify_list_runs` then `apify_get_dataset_items` on its `defaultDatasetId`."

---

## Cost discipline (read this)

| Rule | Why |
|------|-----|
| **Cap items** | `maxItems` + the Actor's own limit field bound the result count and the bill |
| **Test small first** | Run a few items, confirm the output shape, then scale |
| **Prefer sync for small scrapes** | One call, no idle polling |
| **Set `timeout`/`memory`** | A runaway Actor can't burn unbounded compute |
| **Reuse datasets** | If you already ran it, fetch the existing dataset instead of re-running |

Runs consume **compute units, data transfer, proxy, and storage** — all billable. Bound every run.

---

## Anti-patterns

| Don't | Do |
|-------|----|
| Run an Actor without reading its schema | `apify_get_actor` first; match the `input` |
| Use `apify_run_actor` for a huge crawl | Use async; sync caps at ~300 s |
| Poll `apify_get_run` in a tight loop | Sleep/back off between polls |
| Retry a `400` unchanged | Fix the `input` to match the schema |
| Retry a `401` blindly | Fix `APIFY_API_KEY`; stop |
| Scrape with no item cap | Set `maxItems`/`resultsLimit` — runs cost money |
| Re-run to get data you already have | Fetch the existing dataset by id |
| Print the API token | Never expose it; the server redacts, you should too |

See [Tools Reference](03-tools-reference.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm run statuses, the sync cap, and dataset pagination with <https://docs.apify.com>.
