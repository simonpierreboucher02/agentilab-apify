# 05 — Error Handling

The Apify MCP server normalizes failures into a consistent, typed error envelope and handles transient problems automatically. This page explains every failure mode and how an agent should react. **The two most common Apify errors are `400` (your `input` doesn't match the Actor's schema) and `408`/timeout (a synchronous run took too long — switch to async).**

---

## Error envelope

When a tool fails, it returns an MCP error result:

```json
{
  "isError": true,
  "content": [
    { "type": "text", "text": "{\"error\":{\"type\":\"validation\",\"message\":\"Input is not valid: Field input.hashtags is required\"}}" }
  ]
}
```

The `text` payload is a JSON string. Parse it to read the typed error:

| Field | Meaning |
|-------|---------|
| `type` | One of `auth`, `validation`, `rate_limit`, `timeout`, `server`, `network` |
| `message` | Human-readable cause (with the API token redacted) |

Apify returns errors in a `{ "error": { "type": "...", "message": "..." } }` shape; the server parses that and maps it into the typed envelope above.

---

## Error types

| Type | Typical status | Cause | Server behavior | Agent reaction |
|------|----------------|-------|-----------------|----------------|
| `auth` | `401` | Missing/invalid token | Surfaced immediately (not retried) | Stop. Fix `APIFY_API_KEY`. |
| `validation` | `400` | **Input doesn't match the Actor's schema** | Surfaced immediately | Call `apify_get_actor`, fix `input`, retry. |
| `validation` | `404` | Wrong `actorId` / `runId` / `datasetId` / `path` | Surfaced immediately | Fix the id; use `username/actor-name`. |
| `timeout` | `408` | Synchronous run exceeded ~300 s | Surfaced (the run keeps going on Apify) | Switch to `apify_start_actor` + poll; or narrow the scope. |
| `timeout` | — | Request exceeded `APIFY_TIMEOUT_MS` | **Retried** with backoff | Raise `APIFY_TIMEOUT_MS`, or go async. |
| `rate_limit` | `429` | Too many requests | **Retried** with backoff (up to `APIFY_MAX_RETRIES`) | If still failing, slow down. |
| `server` | `5xx` | Apify server-side error | **Retried** with backoff | If exhausted, retry later. |
| `network` | — | Connection failure / DNS / reset | **Retried** with backoff | Check connectivity to `api.apify.com`. |

> `408` on `apify_run_actor` does **not** abort the run — it keeps running on the platform. Recover it with `apify_list_runs` → `apify_get_run` → `apify_get_dataset_items`, or re-run with `apify_start_actor`.

---

## Automatic robustness

The server applies these without agent involvement:

- **Validation** — bad arguments fail fast with a clear message before any network call where possible.
- **Retry** — `429`, `5xx`, timeout, and network errors are retried with exponential backoff, up to `APIFY_MAX_RETRIES` (default `3`).
- **Timeout** — each request is bounded by `APIFY_TIMEOUT_MS` (default `120000`); a client timeout becomes a typed `timeout` error.
- **Redaction** — the API token is removed from all error messages and logs.

> Note: `401`, `404`, and `400` are **not** auto-retried — they are deterministic and need a fix (token, id, or `input`), not a retry.

---

## Recommended agent handling

```text
1. Call the tool (e.g. apify_run_actor).
2. If result.isError -> parse content[0].text as JSON, read error.type / error.message:
   - 401 / auth          -> abort; report token problem. Do not blind-retry.
   - 400 / validation     -> input doesn't match the Actor schema. Call apify_get_actor,
                             fix the input fields, retry.
   - 404 / validation     -> wrong actorId/runId/datasetId. Fix the id (username/actor-name).
   - 408 / sync timeout   -> run too long for sync. Use apify_start_actor + apify_get_run
                             + apify_get_dataset_items, or narrow scope (resultsLimit/maxItems).
   - timeout (client)     -> raise APIFY_TIMEOUT_MS, or go async.
   - 429 / rate_limit     -> let server retries run; slow down.
   - server (5xx)/network -> retry later (server already backed off).
3. On success -> if you got items, use them. If you got a run object (async),
   poll apify_get_run until SUCCEEDED, then apify_get_dataset_items(defaultDatasetId).
```

---

## Examples

**Validation — input doesn't match the schema (most common; fix the input):**

```json
{ "error": { "type": "validation", "message": "Input is not valid: Field input.hashtags is required" } }
```

**Auth error (do not retry):**

```json
{ "error": { "type": "auth", "message": "User was not found or authentication token is not valid" } }
```

**Not found (wrong id):**

```json
{ "error": { "type": "validation", "message": "Actor was not found" } }
```

**Sync run timed out (switch to async):**

```json
{ "error": { "type": "timeout", "message": "Run did not finish within 300 seconds (408 Request Timeout)" } }
```

**Rate limit (auto-retried):**

```json
{ "error": { "type": "rate_limit", "message": "Rate limit exceeded. Retrying with backoff." } }
```

See [Troubleshooting](08-troubleshooting.md) for symptom-by-symptom fixes.

> Verification needed: confirm error shapes and the sync run cap with <https://docs.apify.com>.
