# Reference — Parameters

Parameters for the Apify MCP tools, with recommended defaults. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

## `apify_search_actors`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `search` | string | No | Keywords (broad, e.g. `instagram`) |
| `category` | string | No | Store category (e.g. `SOCIAL_MEDIA`, `ECOMMERCE`) |
| `limit` | number | No | Results per page. Default `10` |
| `offset` | number | No | Pagination offset |
| `sortBy` | string | No | Sort order (popularity / relevance) |

Use broad keywords; prefer high-usage results.

---

## `apify_get_actor`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `actorId` | string | **Yes** | `username/actor-name` (converted to the tilde form) |

Call this **before** running, to learn the Actor's input schema.

---

## `apify_run_actor` (synchronous)

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `actorId` | string | **Yes** | `username/actor-name` |
| `input` | object | **Yes** | The Actor input, matching its schema |
| `timeout` | number | No | Run timeout in **seconds** |
| `memory` | number | No | Memory in **MB** |
| `maxItems` | number | No | Cap returned items (controls cost) |
| `format` | string | No | `json` (default), `csv`, `xml`, ... |

Blocks until done; returns the dataset items. Hard **300 s** server cap (`408` if exceeded).

---

## `apify_start_actor` (asynchronous)

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `actorId` | string | **Yes** | `username/actor-name` |
| `input` | object | **Yes** | The Actor input |
| `timeout` | number | No | Run timeout in **seconds** |
| `memory` | number | No | Memory in **MB** |
| `build` | string | No | Specific Actor build tag/version |
| `waitForFinish` | number | No | Seconds to wait before returning. **Max 60** |

Returns the run object immediately (`id`, `defaultDatasetId`, `status`).

---

## `apify_get_run`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `runId` | string | **Yes** | The run id from `apify_start_actor` |

Returns `status`, `defaultDatasetId`, `stats.computeUnits`. Statuses: `READY`, `RUNNING`, `SUCCEEDED`, `FAILED`, `ABORTED`, `TIMED-OUT`.

---

## `apify_get_dataset_items`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `datasetId` | string | **Yes** | Usually the run's `defaultDatasetId` |
| `offset` | number | No | Items to skip (pagination) |
| `limit` | number | No | Items per page. Default `100` |
| `fields` | string | No | Comma-separated keys to keep |
| `clean` | boolean | No | Drop empty items / hidden fields |
| `format` | string | No | `json` (default), `csv`, `xml`, ... |

Page with `offset` + `limit` until a short page.

---

## `apify_list_runs`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `limit` | number | No | How many runs |
| `offset` | number | No | Pagination offset |
| `desc` | boolean | No | Newest-first. Default `true` |
| `status` | string | No | Filter (`SUCCEEDED`, `FAILED`, `RUNNING`, ...) |

---

## `apify_request`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `method` | string | No | `GET`/`POST`/`PUT`/`PATCH`/`DELETE`. Default `GET` |
| `path` | string | **Yes** | Endpoint path under the base (e.g. `/users/me`) |
| `body` | object | No | JSON body for write methods |

---

## Recommended defaults

| Param | Default to |
|-------|-----------|
| `search` | Broad keyword (platform name) |
| `maxItems` / `resultsLimit` | Always set; the true item ceiling |
| Run mode | Sync (`apify_run_actor`) for quick; async for long |
| `timeout` / `memory` | Set to bound every run |
| `limit` (dataset) | `100`, page with `offset` |
| `clean` | `true` for tidy items |

See [endpoints.md](endpoints.md) and [best-practices.md](best-practices.md).
