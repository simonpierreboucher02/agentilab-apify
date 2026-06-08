# Reference — Endpoints (the 8 tools)

The Apify MCP server exposes 8 tools, each mapping to an Apify REST endpoint under the base `https://api.apify.com/v2`. For full schemas and example I/O, see the MCP [Tools Reference](../../mcp/docs/03-tools-reference.md).

---

| Tool | Args | Endpoint | Use |
|------|------|----------|-----|
| `apify_search_actors` | `search`, `category?`, `limit?`, `offset?`, `sortBy?` | `GET /store` | Find Actors in the Store (start here) |
| `apify_get_actor` | `actorId` | `GET /acts/{actorId}` | Actor details + input schema (read before running) |
| `apify_run_actor` | `actorId`, `input`, `timeout?`, `memory?`, `maxItems?`, `format?` | `POST /acts/{actorId}/run-sync-get-dataset-items` | **Run sync, return items** (primary) |
| `apify_start_actor` | `actorId`, `input`, `timeout?`, `memory?`, `build?`, `waitForFinish?` | `POST /acts/{actorId}/runs` | Start async, return run object |
| `apify_get_run` | `runId` | `GET /actor-runs/{runId}` | Poll status + `defaultDatasetId` |
| `apify_get_dataset_items` | `datasetId`, `offset?`, `limit?`, `fields?`, `clean?`, `format?` | `GET /datasets/{datasetId}/items` | Fetch scraped items (paginated) |
| `apify_list_runs` | `limit?`, `offset?`, `desc?`, `status?` | `GET /actor-runs` | List recent runs / recover ids |
| `apify_request` | `method?`, `path`, `body?` | any endpoint | Generic escape hatch |

---

## `apify_search_actors`

Search the public Store. Use **broad** keywords (the platform name). Returns matching Actors with `username`, `name`, `title`, `description`, and `stats` (usage). Prefer high-usage, reputable Actors. Always do at least one broad search.

## `apify_get_actor`

The **mandatory pre-flight**. Returns the Actor's description and **input schema** — the exact fields, required parameters, types, and defaults you must match in `input`. Accepts `username/actor-name` (converted to the tilde form).

## `apify_run_actor`

The workhorse. Runs the Actor **synchronously** via `run-sync-get-dataset-items` and returns the dataset items directly. Hard **300-second** server cap (`408` if exceeded). Pass `maxItems`/`timeout`/`memory`/`format` to bound and shape the run.

## `apify_start_actor`

Starts a run **asynchronously** and returns the run object immediately (with `id` and `defaultDatasetId`). For long jobs. `waitForFinish` caps at **60 s**; `build` selects a specific Actor build.

## `apify_get_run`

Poll a run's `status` (`READY`/`RUNNING`/`SUCCEEDED`/`FAILED`/`ABORTED`/`TIMED-OUT`) and read `defaultDatasetId` and `stats.computeUnits`. Poll with a delay.

## `apify_get_dataset_items`

Read items from a dataset. Page with `offset` + `limit` (default `100`); trim with `fields`; drop empties with `clean`; export with `format` (`json`/`csv`/`xml`).

## `apify_list_runs`

List your recent runs across all Actors. Filter by `status`, sort by `desc`. Use it to recover a `runId`/`defaultDatasetId` or audit spend.

## `apify_request` (generic)

Call any endpoint the dedicated tools don't cover. Default `method` is `GET`.

```json
{ "name": "apify_request", "arguments": { "method": "GET", "path": "/users/me" } }
```

Common uses:

- `GET /users/me` — your account (good liveness check; no run cost).
- `GET /key-value-stores/{id}/records/OUTPUT` — read a run's key-value output.
- `GET /actor-runs/{id}/log` — a run's log.
- `POST /actor-runs/{id}/abort` — stop a run.
- `/actor-tasks`, `/webhooks`, `/schedules` — automation primitives.

---

## Pointer to API docs

For authoritative request/response shapes, parameters, and new endpoints, see the official API docs at <https://docs.apify.com/api/v2>.

> Verification needed: confirm endpoint paths and fields with <https://docs.apify.com>.
