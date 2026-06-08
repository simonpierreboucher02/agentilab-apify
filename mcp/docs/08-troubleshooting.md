# 08 — Troubleshooting

Symptom-by-symptom fixes for the Apify MCP server. **Start here:** the two most common problems are a `400` because your `input` doesn't match the Actor's schema, and a sync timeout (`408`) because the run was too long for `apify_run_actor`.

---

## `400` invalid input — your `input` doesn't match the Actor's schema (read this first)

**Meaning.** The `input` you passed to `apify_run_actor` / `apify_start_actor` is missing a required field or has the wrong type. Every Actor has a **different** input schema.

**Fixes:**

1. Call `apify_get_actor` for the Actor and read its input fields, required parameters, and defaults.
2. Match field **names and types exactly** (e.g. `hashtags` must be an **array**, not a string).
3. Provide all **required** fields. For `apify/instagram-hashtag-scraper`, `hashtags` is required.
4. Retry with the corrected `input`.

> This is **not** retryable unchanged — fix the `input` first.

---

## Sync run times out (`408` / `timeout`)

**Meaning.** `apify_run_actor` runs synchronously with a hard **300-second** server cap. A longer run returns `408 Request Timeout` (the run keeps going on the platform).

**Fixes:**

1. **Switch to async:** `apify_start_actor` → poll `apify_get_run` until `SUCCEEDED` → `apify_get_dataset_items(defaultDatasetId)`.
2. Or **narrow the scope** so the sync run finishes faster: lower `resultsLimit` / `maxItems`.
3. To recover the data from the timed-out call, find the run with `apify_list_runs`, then fetch its dataset.
4. If it's a **client** timeout (not 408), raise `APIFY_TIMEOUT_MS` (e.g. `300000`).

---

## `401` Unauthorized

**Meaning.** Missing or invalid `APIFY_API_KEY`.

**Fixes:**

1. Confirm the env var is set in the MCP client's `env` block (or the launch environment) and starts with `apify_api_`.
2. Confirm the value is a valid token from <https://console.apify.com/settings/integrations>.
3. Confirm the token hasn't been regenerated/revoked. If unsure, regenerate and update the config.
4. Restart the MCP client so it picks up the new env.

---

## `404` not found

**Meaning.** A wrong `actorId`, `runId`, `datasetId`, or `apify_request` `path`.

**Fixes:**

1. For Actors, use the `username/actor-name` form (e.g. `apify/instagram-scraper`). The server converts the slash to a tilde for the API.
2. Confirm the Actor exists via `apify_search_actors` or `apify_get_actor`.
3. For runs/datasets, recover ids with `apify_list_runs` / `apify_get_run` (`defaultDatasetId`).
4. For `apify_request`, double-check the `path` (e.g. `/users/me`, `/actor-runs`, `/datasets/{id}/items`).

---

## `429` Rate limited

**Meaning.** You exceeded Apify's per-token request rate.

**Fixes:**

1. The server **auto-retries** with exponential backoff (`APIFY_MAX_RETRIES`). Let it run.
2. If it still fails, **slow your request rate** and back off between polls.
3. Don't poll `apify_get_run` in a tight loop — sleep between checks.

---

## Empty dataset / no items returned

**Meaning.** The run produced no items, or you're reading the wrong dataset.

**Fixes:**

1. Check the run with `apify_get_run` — is `status` `SUCCEEDED`? A `FAILED`/`ABORTED` run has no useful data.
2. Use the run's `defaultDatasetId` for `apify_get_dataset_items` (not a guessed id).
3. Confirm the Actor's `input` actually targets data that exists (e.g. a real hashtag with posts).
4. Check `offset`/`limit` — you may have paged past the end.

---

## Run failed (`status: FAILED`)

**Meaning.** The Actor itself errored during the run.

**Fixes:**

1. Read the run details via `apify_get_run`; check the run log via `apify_request` (`GET /actor-runs/{id}/log`).
2. Re-check the `input` against the Actor schema (`apify_get_actor`).
3. The target site may be blocking — some Actors need proxy settings in the `input`.
4. Retry with adjusted input or a different, higher-rated Actor for the same site.

---

## Unexpected cost / usage spike

**Meaning.** Runs consume billable platform usage (compute units, data transfer, proxy, storage).

**Fixes:**

1. Always cap with `maxItems` and the Actor's own limit field (`resultsLimit`).
2. Set `timeout`/`memory` on runs so nothing runs unbounded.
3. Set account spend limits in the Apify Console.
4. Audit recent runs with `apify_list_runs` and inspect `stats.computeUnits` via `apify_get_run`.

---

## Timeouts / hangs

**Meaning.** A request exceeded `APIFY_TIMEOUT_MS`, or the network stalled.

**Fixes:**

1. Raise `APIFY_TIMEOUT_MS` (e.g. `300000`) for slow synchronous runs — or use async.
2. Check connectivity to `api.apify.com`.
3. The server retries timeouts/network errors with backoff.

---

## Tools don't appear in the client

**Fixes:**

1. Verify the path in `args` is **absolute** and correct.
2. Confirm `command` is `node` and Node 18+ is installed.
3. Restart the MCP client after editing config.
4. Run the server manually (`APIFY_API_KEY=apify_api_your-token node apify-mcp.mjs`) to surface startup errors.

---

## Other quick checks

| Symptom | Check |
|---------|-------|
| `400` on a run | Did you `apify_get_actor` and match the input schema? |
| `408` on `apify_run_actor` | Run > ~300 s — use `apify_start_actor` + poll |
| `404` on an Actor | Is `actorId` in `username/actor-name` form and real? |
| Empty results | Is the run `SUCCEEDED`? Right `defaultDatasetId`? |
| Surprising bill | Cap `maxItems`/`resultsLimit`; set spend limits |
| Token leaking into logs | Should not happen — server redacts; don't paste the token elsewhere |

---

## Diagnostic toolkit

| Question | Tool |
|----------|------|
| Is my token valid + connectivity OK? | `apify_request` → `GET /users/me` (no run cost) |
| Does an Actor exist / what's its input? | `apify_search_actors` / `apify_get_actor` |
| What's the status of my run? | `apify_get_run` |
| Where are my recent runs / dataset ids? | `apify_list_runs` |
| What did the run actually scrape? | `apify_get_dataset_items` (use `defaultDatasetId`) |

See [Error Handling](05-error-handling.md) for the full reaction matrix.

> Verification needed: confirm error strings, the sync cap, and rate limits with <https://docs.apify.com>.
