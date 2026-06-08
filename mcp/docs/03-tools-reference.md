---
title: Tools Reference
featured: true
---

# 03 — Tools Reference

The Apify MCP server exposes **8 tools**. Each maps to an Apify REST endpoint under the base `https://api.apify.com/v2`. All requests authenticate with `Authorization: Bearer <APIFY_API_KEY>`. Every tool's output is **redacted** so the token never leaks, and errors surface as a typed envelope (see [Error Handling](05-error-handling.md)).

| # | Tool | Mapped endpoint |
|---|------|-----------------|
| 1 | [`apify_search_actors`](#1-apify_search_actors) | `GET /store` |
| 2 | [`apify_get_actor`](#2-apify_get_actor) | `GET /acts/{actorId}` |
| 3 | [`apify_run_actor`](#3-apify_run_actor) | `POST /acts/{actorId}/run-sync-get-dataset-items` |
| 4 | [`apify_start_actor`](#4-apify_start_actor) | `POST /acts/{actorId}/runs` |
| 5 | [`apify_get_run`](#5-apify_get_run) | `GET /actor-runs/{runId}` |
| 6 | [`apify_get_dataset_items`](#6-apify_get_dataset_items) | `GET /datasets/{datasetId}/items` |
| 7 | [`apify_list_runs`](#7-apify_list_runs) | `GET /actor-runs` |
| 8 | [`apify_request`](#8-apify_request) | *any endpoint* |

---

## Error envelope (all tools)

When a tool fails, it returns:

```json
{ "isError": true, "content": [ { "type": "text", "text": "{\"error\":{\"type\":\"validation\",\"message\":\"...\"}}" } ] }
```

The `text` is a JSON string carrying a typed error (`auth` / `validation` / `rate_limit` / `timeout` / `server` / `network`), parsed from Apify's `{ error: { type, message } }` shape. The API token is redacted from the message.

---

## Three facts that catch everyone (read this first)

> **1. Sync vs. async.** `apify_run_actor` **blocks** until the run finishes and returns the items (best for quick scrapes, ≤ ~300 s). For long jobs, use `apify_start_actor` → `apify_get_run` → `apify_get_dataset_items`.
>
> **2. Read the input schema first.** Call `apify_get_actor` to learn an Actor's exact input fields before running — every Actor has a different `input`.
>
> **3. Runs cost money.** Each run consumes platform usage (compute units, data transfer, proxy, storage). Set `maxItems`/`timeout`/`memory` and test small.

---

## 1. `apify_search_actors`

**Description.** Search the public Apify Store for Actors. Maps to `GET /store`.

**When to use.** As the **entry point** — find an Actor that scrapes the site or data type you need. There is almost certainly one already.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `search` | string | No | Search keywords (e.g. `instagram`, `google maps`). Broad terms work best. |
| `category` | string | No | Restrict to a Store category (e.g. `SOCIAL_MEDIA`, `ECOMMERCE`). |
| `limit` | number | No | Results per page. Default `10`. |
| `offset` | number | No | Pagination offset. |
| `sortBy` | string | No | Sort order (e.g. by popularity / relevance). |

**Output shape:**

```json
{
  "data": {
    "total": 2422,
    "items": [
      {
        "id": "shu8hvrXbJbY3Eb9W",
        "name": "instagram-scraper",
        "username": "apify",
        "title": "Instagram Scraper",
        "description": "Scrape and download Instagram posts, profiles, places, hashtags...",
        "stats": { "totalUsers": 281879 }
      }
    ]
  }
}
```

**Example input:**

```json
{ "name": "apify_search_actors", "arguments": { "search": "instagram", "limit": 5 } }
```

```bash
curl -s "https://api.apify.com/v2/store?search=instagram&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> Live-verified: searching `instagram` returned **2422** Actors, including `apify/instagram-scraper`, `apify/instagram-hashtag-scraper`, and `apify/instagram-profile-scraper`.

**Common errors:** `401` (bad token). An empty list usually means the keyword was too narrow — broaden it.

---

## 2. `apify_get_actor`

**Description.** Get an Actor's details, including a reference to its **input schema**. Maps to `GET /acts/{actorId}`.

**When to use.** **Before running an Actor** — to learn its exact input fields, required parameters, defaults, and what it does.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `actorId` | string | **Yes** | `username/actor-name` (e.g. `apify/instagram-hashtag-scraper`). The server converts the slash to a tilde for the API path. |

**Output shape:**

```json
{
  "data": {
    "id": "reGe1ST3OBgYZSsZJ",
    "name": "instagram-hashtag-scraper",
    "username": "apify",
    "title": "Instagram Hashtag Scraper",
    "description": "Scrape Instagram posts and reels by hashtags...",
    "defaultRunOptions": { "memoryMbytes": 1024, "timeoutSecs": 3600 },
    "exampleRunInput": { "body": "{ \"hashtags\": [\"webscraping\"] }" }
  }
}
```

**Example input:**

```json
{ "name": "apify_get_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper" } }
```

```bash
curl -s "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> Live-verified: `apify/instagram-hashtag-scraper` takes `hashtags` (required, array), `resultsType` (`posts`/`reels`/`stories`, default `posts`), `resultsLimit` (integer), and `keywordSearch` (boolean).

**Common errors:** `404` (wrong `actorId`), `401` (bad token).

---

## 3. `apify_run_actor`

**Description.** **Run an Actor synchronously and return its scraped dataset items.** Maps to `POST /acts/{actorId}/run-sync-get-dataset-items`. The headline tool.

**When to use.** Quick scrapes that finish within a few minutes. The call **blocks** until the run completes, then hands you the data — no polling, no separate dataset fetch.

> The synchronous endpoint has a hard **300-second** server cap. If the run takes longer, the API returns `408 Request Timeout` (the run keeps going on the platform). For long jobs, use [`apify_start_actor`](#4-apify_start_actor) instead.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `actorId` | string | **Yes** | `username/actor-name`. |
| `input` | object | **Yes** | The Actor input, matching its schema (from `apify_get_actor`). |
| `timeout` | number | No | Run timeout in **seconds**. |
| `memory` | number | No | Memory in **MB** for the run. |
| `maxItems` | number | No | Cap the number of dataset items returned (controls cost). |
| `format` | string | No | Output format (`json` default, `csv`, `xml`, ...). |

**Output shape:** an **array of dataset items** (the scraped data), shape depends on the Actor:

```json
[
  {
    "id": "3..._abc",
    "type": "Image",
    "shortCode": "C...",
    "caption": "Learning web scraping today! #webscraping",
    "hashtags": ["webscraping"],
    "url": "https://www.instagram.com/p/C.../",
    "commentsCount": 12,
    "likesCount": 340,
    "timestamp": "2024-11-02T10:15:00.000Z",
    "ownerUsername": "someaccount"
  }
]
```

**Example input:**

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

```bash
curl -s -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?maxItems=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"hashtags":["webscraping"],"resultsType":"posts","resultsLimit":5}'
```

> Live-verified: a synchronous run of `apify/instagram-hashtag-scraper` returned real Instagram post items (HTTP `201`).

**Common errors:** `400` (input doesn't match schema — `apify_get_actor` first), `408` (exceeded ~300 s — use async), `404` (wrong `actorId`), `401` (bad token).

---

## 4. `apify_start_actor`

**Description.** Start an Actor run **asynchronously** and return the run object immediately. Maps to `POST /acts/{actorId}/runs`.

**When to use.** Long-running jobs that may exceed the synchronous 300 s cap (large crawls, deep scrapes). Start the run, then poll with [`apify_get_run`](#5-apify_get_run) and fetch results with [`apify_get_dataset_items`](#6-apify_get_dataset_items).

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `actorId` | string | **Yes** | `username/actor-name`. |
| `input` | object | **Yes** | The Actor input, matching its schema. |
| `timeout` | number | No | Run timeout in **seconds**. |
| `memory` | number | No | Memory in **MB**. |
| `build` | string | No | Specific Actor build tag/version to run. |
| `waitForFinish` | number | No | Seconds to wait for the run before returning. **Max 60.** |

**Output shape:** the **run object** (note the status and dataset id):

```json
{
  "data": {
    "id": "HG7ML7M8z78Ye7M5p",
    "actId": "reGe1ST3OBgYZSsZJ",
    "status": "RUNNING",
    "startedAt": "2024-11-02T10:20:00.000Z",
    "defaultDatasetId": "9RnzGwd5sR67Bqmany",
    "defaultKeyValueStoreId": "..."
  }
}
```

**Example input:**

```json
{
  "name": "apify_start_actor",
  "arguments": {
    "actorId": "apify/instagram-scraper",
    "input": { "search": "nasa", "searchType": "hashtag", "resultsLimit": 500 }
  }
}
```

```bash
curl -s -X POST "https://api.apify.com/v2/acts/apify~instagram-scraper/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"search":"nasa","searchType":"hashtag","resultsLimit":500}'
```

Grab `data.id` (the `runId`) and `data.defaultDatasetId` for the next steps.

**Common errors:** `400` (bad input), `404` (wrong `actorId`), `401` (bad token).

---

## 5. `apify_get_run`

**Description.** Get a run's current status and metadata. Maps to `GET /actor-runs/{runId}`.

**When to use.** **Poll** an async run started with `apify_start_actor` until `status` is terminal, then read `defaultDatasetId`.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `runId` | string | **Yes** | The run id (from `apify_start_actor`). |

**Output shape:**

```json
{
  "data": {
    "id": "HG7ML7M8z78Ye7M5p",
    "status": "SUCCEEDED",
    "startedAt": "2024-11-02T10:20:00.000Z",
    "finishedAt": "2024-11-02T10:26:31.000Z",
    "defaultDatasetId": "9RnzGwd5sR67Bqmany",
    "stats": { "computeUnits": 0.07 }
  }
}
```

Run `status` values: `READY`, `RUNNING`, `SUCCEEDED`, `FAILED`, `ABORTED`, `TIMED-OUT`.

**Example input:**

```json
{ "name": "apify_get_run", "arguments": { "runId": "HG7ML7M8z78Ye7M5p" } }
```

```bash
curl -s "https://api.apify.com/v2/actor-runs/HG7ML7M8z78Ye7M5p" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

**Common errors:** `404` (wrong `runId`), `401` (bad token).

---

## 6. `apify_get_dataset_items`

**Description.** Read items from a dataset, paginated. Maps to `GET /datasets/{datasetId}/items`.

**When to use.** After an async run **SUCCEEDED**, fetch the scraped data from its `defaultDatasetId`. Also use it to page through large datasets.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `datasetId` | string | **Yes** | The dataset id (usually `defaultDatasetId` from the run). |
| `offset` | number | No | Items to skip. |
| `limit` | number | No | Items to return. Default `100`. |
| `fields` | string | No | Comma-separated field names to keep (shrinks payload). |
| `clean` | boolean | No | Return only non-empty items without hidden fields. |
| `format` | string | No | `json` (default), `csv`, `xml`, ... |

**Output shape:** an **array of items** (same shape the Actor wrote):

```json
[
  { "caption": "Learning web scraping today!", "likesCount": 340, "url": "https://www.instagram.com/p/C.../" },
  { "caption": "Another post", "likesCount": 88, "url": "https://www.instagram.com/p/D.../" }
]
```

**Example input:**

```json
{
  "name": "apify_get_dataset_items",
  "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "limit": 100, "clean": true }
}
```

```bash
curl -s "https://api.apify.com/v2/datasets/9RnzGwd5sR67Bqmany/items?limit=100&clean=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> Live-verified: `apify_get_dataset_items` returned the items written by a completed run.

**Pagination:** datasets can be large — page with `offset` + `limit` until you receive fewer than `limit` items.

**Common errors:** `404` (wrong `datasetId`), `401` (bad token). Empty array = run produced no items, or wrong dataset.

---

## 7. `apify_list_runs`

**Description.** List your recent Actor runs across all Actors. Maps to `GET /actor-runs`.

**When to use.** Find a recent run, audit history, or recover a `runId`/`defaultDatasetId` you didn't keep.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `limit` | number | No | How many runs to return. |
| `offset` | number | No | Pagination offset. |
| `desc` | boolean | No | Newest-first. Default `true`. |
| `status` | string | No | Filter by status (`SUCCEEDED`, `FAILED`, `RUNNING`, ...). |

**Output shape:**

```json
{
  "data": {
    "total": 69,
    "items": [
      { "id": "HG7ML7M8z78Ye7M5p", "actId": "reGe1ST3OBgYZSsZJ", "status": "SUCCEEDED", "defaultDatasetId": "9RnzGwd5sR67Bqmany" }
    ]
  }
}
```

**Example input:**

```json
{ "name": "apify_list_runs", "arguments": { "limit": 10, "status": "SUCCEEDED" } }
```

```bash
curl -s "https://api.apify.com/v2/actor-runs?limit=10&desc=true&status=SUCCEEDED" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> Live-verified: `apify_list_runs` returned the account's run history (**69** runs total at test time).

**Common errors:** `401` (bad token).

---

## 8. `apify_request`

**Description.** Generic passthrough to **any** Apify API endpoint. Maps to whatever `path` you provide under the base.

**When to use.** Anything the dedicated tools don't cover — your user (`/users/me`), key-value store records, Actor tasks, webhooks, schedules, aborting a run, etc.

**Input schema:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | `GET` / `POST` / `PUT` / `PATCH` / `DELETE`. Default `GET`. |
| `path` | string | **Yes** | Endpoint path under the base, e.g. `/users/me`, `/key-value-stores/{id}/records/OUTPUT`, `/actor-tasks`, `/webhooks`. |
| `body` | object | No | JSON body for write methods. |

**Example inputs:**

```json
{ "name": "apify_request", "arguments": { "method": "GET", "path": "/users/me" } }
```

```json
{ "name": "apify_request", "arguments": { "method": "GET", "path": "/key-value-stores/9RnzGwd5sR67BqOUT/records/OUTPUT" } }
```

```bash
curl -s "https://api.apify.com/v2/users/me" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

Default `method` is `GET`. Use it for users, key-value stores, tasks, webhooks, schedules, or aborting a run (`POST /actor-runs/{id}/abort`).

**Common errors:** `404` (wrong `path`), `400` (bad `body`), `401` (bad token).

---

## Summary

| Goal | Tool |
|------|------|
| Find an Actor | `apify_search_actors` |
| Learn its input fields | `apify_get_actor` |
| Scrape now and get the data | `apify_run_actor` |
| Start a long job | `apify_start_actor` |
| Poll a job | `apify_get_run` |
| Fetch results | `apify_get_dataset_items` |
| See run history | `apify_list_runs` |
| Everything else | `apify_request` |

See [Agent Usage](06-agent-usage.md) for the end-to-end workflow and [Error Handling](05-error-handling.md) for the reaction matrix.

> Verification needed: confirm endpoint paths, parameters, and response shapes with <https://docs.apify.com>.
