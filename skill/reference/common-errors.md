# Reference — Common Errors

Error catalog for the Apify MCP server and the correct agent reaction to each. Errors surface as a typed envelope (`{"error":{"type","message"}}`, parsed from Apify's `{error:{type,message}}` shape) with the API token redacted.

---

## Quick table

| Error / code | Cause | Reaction |
|--------------|-------|----------|
| `401` | Missing/invalid `APIFY_API_KEY` | Stop; fix the token. Don't retry blindly. |
| `400` | `input` doesn't match the Actor's schema | `apify_get_actor`, fix `input`, retry. |
| `404` | Wrong `actorId`/`runId`/`datasetId`/`path` | Fix the id; use `username/actor-name`. |
| `408` / sync timeout | Sync run exceeded ~300 s | Switch to async (`apify_start_actor` + poll) or narrow scope. |
| `429` | Rate limited | Let server retries run; back off. |
| `timeout` | Request exceeded `APIFY_TIMEOUT_MS` | Raise the timeout; or go async. |
| `5xx` | Upstream/server error | Server retries with backoff; then retry later. |
| Empty result | Run produced nothing / wrong dataset | Check `apify_get_run` status; use `defaultDatasetId`. |

---

## `401` — unauthorized

The token is missing, malformed, or revoked. Confirm `APIFY_API_KEY` is set in the MCP env and is a valid token from <https://console.apify.com/settings/integrations> (starts with `apify_api_`). Restart the client after fixing. Do not loop retries — they will all fail.

## `400` — invalid input

The most common run error. Your `input` doesn't satisfy the Actor's schema (missing required field, wrong type). **Every Actor's input differs.** Call `apify_get_actor`, match field names and types exactly (e.g. `hashtags` must be an **array**), provide all required fields, and retry.

## `404` — not found

Wrong `actorId`, `runId`, `datasetId`, or `apify_request` `path`. Use `username/actor-name` for Actors (the server converts the slash to a tilde). Recover run/dataset ids with `apify_list_runs` / `apify_get_run` (`defaultDatasetId`).

## `408` — synchronous run timeout

`apify_run_actor` has a hard **300-second** cap. The run keeps going on the platform. Switch to async (`apify_start_actor` → poll `apify_get_run` → `apify_get_dataset_items`), or narrow scope (`resultsLimit`/`maxItems`). To recover the timed-out run's data, find it via `apify_list_runs`.

## `429` — rate limited

Too many requests. The server auto-retries with exponential backoff (`APIFY_MAX_RETRIES`). If still failing, slow down and increase the delay between polls — don't hammer `apify_get_run`.

## `timeout` (client)

The request exceeded `APIFY_TIMEOUT_MS` (default `120000`). Raise it (e.g. `300000`) for slow sync runs, or switch to async. The server retries timeouts with backoff.

## `5xx` — server error

A transient Apify-side failure. The server retries with backoff; if exhausted, retry later.

## Empty / no items

The run produced no data, or you're reading the wrong dataset. Confirm `apify_get_run` shows `SUCCEEDED`, use the run's `defaultDatasetId`, verify the `input` targets real data, and check you haven't paged past the end (`offset`).

## Run `FAILED`

The Actor errored. Read the log (`apify_request` `GET /actor-runs/{id}/log`), re-check `input` against the schema, consider proxy settings the Actor may need, or try a different reputable Actor.

---

## Decision flow

```text
401         -> fix token, stop
400         -> apify_get_actor; fix input; retry
404         -> fix id (username/actor-name); recover via apify_list_runs
408/sync    -> go async (start + poll + fetch) or narrow scope
429         -> back off (server already retries)
timeout     -> raise APIFY_TIMEOUT_MS, or go async
5xx         -> retry later (server already backed off)
empty       -> check run status; use defaultDatasetId
FAILED      -> read log; fix input; retry / switch Actor
success     -> use items; cite Actor + run id + count + computeUnits
```

See the MCP [Error Handling](../../mcp/docs/05-error-handling.md) and [Troubleshooting](../../mcp/docs/08-troubleshooting.md).
