# 07 — Production Deployment

Running the Apify MCP server reliably, safely, and **cost-consciously** in production.

---

## Transport: stdio vs. container

The server speaks MCP over **stdio**. Two common deployment shapes:

### Local stdio (desktop / single-user)

The MCP client (Claude Desktop, Claude Code, Cursor) launches the server as a child process via `command` + `args`. Simplest setup; the token lives in the client's `env` block.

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

### Containerized stdio (servers / shared hosts)

Package the prebuilt bundle into a container and launch it as the stdio command. Inject the token from the orchestrator's secret store.

```dockerfile
FROM node:20-slim
WORKDIR /app
COPY apify-mcp.mjs ./
# APIFY_API_KEY supplied at runtime, never baked into the image
ENTRYPOINT ["node", "apify-mcp.mjs"]
```

```bash
docker run --rm -i \
  -e APIFY_API_KEY="$APIFY_API_KEY" \
  -e APIFY_MAX_RETRIES="3" \
  -e APIFY_TIMEOUT_MS="120000" \
  apify-mcp
```

> Use `-i` (interactive) so stdio stays connected. Do **not** bake the token into the image.

---

## Secrets

- Supply `APIFY_API_KEY` from a **secret manager** (Vault, AWS/GCP Secrets Manager, Kubernetes Secret), injected as an env var at launch.
- Never commit the token; use `apify_api_your-token` in any tracked config.
- Use a **scoped / per-deployment** token so a leak is bounded and easy to revoke.
- Rely on the server's token redaction, and avoid `LOG_LEVEL=debug` in prod.

See [Security](04-security.md).

---

## Cost governance (production-critical)

Apify runs cost real money — **compute units, data transfer, proxy, and storage**. In production, govern spend explicitly:

| Mechanism | How |
|-----------|-----|
| **Item caps** | Always pass `maxItems` to `apify_run_actor` and the Actor's own limit field (`resultsLimit`, `maxResults`, ...) in the `input`. |
| **Time/memory caps** | Set `timeout` (seconds) and `memory` (MB) on every run. |
| **Sync for small, async for large** | Sync (`apify_run_actor`) caps at ~300 s; large jobs go async to avoid `408`. |
| **Spend limits** | Set account/usage limits in the Apify Console so an unbounded loop can't drain the budget. |
| **Reuse datasets** | Fetch existing dataset results by id instead of re-running an Actor for the same data. |
| **Track usage** | `apify_get_run` returns `stats.computeUnits`; review the Usage column in the Console. |

> Treat every run as a billable operation. A buggy agent loop calling `apify_run_actor` repeatedly is a budget incident, not just a bug.

---

## Sync vs. async at scale

- **Synchronous** (`apify_run_actor`) is simplest but bounded by the **300-second** server cap. Use it for small, fast scrapes.
- **Asynchronous** (`apify_start_actor` → `apify_get_run` → `apify_get_dataset_items`) for anything that may run long. Poll with backoff (e.g. every 5–10 s); `waitForFinish` on `apify_start_actor` caps at **60 s**.
- For recurring jobs, consider Apify **tasks**, **schedules**, and **webhooks** via `apify_request` rather than long-lived polling loops.

---

## Rate limits & reliability

| Mechanism | How |
|-----------|-----|
| Rate limit | Apify throttles per token. The server retries `429` with exponential backoff (up to `APIFY_MAX_RETRIES`). |
| Transient errors | `5xx`/timeout/network are retried with exponential backoff. |
| Deterministic errors | `400`/`401`/`404` are **not** retried — they need a fix (input, token, id), not a retry. |

Operational practices:

- **Page large datasets** — use `offset` + `limit` (default `100`) on `apify_get_dataset_items` for big results.
- **Shrink payloads** — pass `fields` to keep only needed columns and `clean=true` to drop empties.
- **Poll politely** — back off between `apify_get_run` calls; don't hammer.

---

## Tuning

| Setting | Production guidance |
|---------|---------------------|
| `APIFY_TIMEOUT_MS` | Raise toward `300000` for slow synchronous runs; or use async and keep it modest |
| `APIFY_MAX_RETRIES` | `3` is sane; the server backs off exponentially |
| `LOG_LEVEL` | `info` or `warn` in prod; never `debug` on shared hosts |

---

## Health & readiness

- An `apify_request` to `GET /users/me` is a good liveness check — validates token + connectivity without spending run usage.
- `apify_search_actors` (small `limit`) confirms the token works and the Store is reachable.
- `apify_list_runs` confirms run history is accessible and lets you audit recent spend.

---

## Reliability checklist

- Let the server handle `429`/`5xx`/timeout/network retries with backoff (`APIFY_MAX_RETRIES`).
- For endpoints not wrapped by a dedicated tool, reach them via `apify_request`.
- Bound every run with `maxItems` / `timeout` / `memory` and account spend limits.
- Use async + polling for long jobs to avoid the 300 s sync cap.
- Page large datasets; shrink payloads with `fields` / `clean`.

See [Configuration](02-configuration.md) and [Error Handling](05-error-handling.md).

> Verification needed: confirm rate limits, the sync cap, and usage/pricing with <https://docs.apify.com>.
