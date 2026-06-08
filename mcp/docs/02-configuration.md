# 02 — Configuration

This page covers every environment variable the Apify MCP server reads, the `Authorization` header, the `username~actor-name` id form, the synchronous run cap, and how to configure the server per MCP client.

---

## Environment variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `APIFY_API_KEY` | **Yes** | — | Your Apify API token (starts with `apify_api_`). Sent as `Authorization: Bearer <token>`. Create one at <https://console.apify.com/settings/integrations>. |
| `APIFY_API_BASE_URL` | No | `https://api.apify.com/v2` | Override the API base URL (proxy, gateway, or self-hosted relay). Includes the `/v2` path. |
| `APIFY_TIMEOUT_MS` | No | `120000` | Per-request **client** timeout in milliseconds. Raise for synchronous runs that take longer. |
| `APIFY_MAX_RETRIES` | No | `3` | Number of automatic retries on `429`, `5xx`, timeout, and network failures (exponential backoff). |
| `LOG_LEVEL` | No | `info` | Logging verbosity: `debug`, `info`, `warn`, `error`. `debug` shows request lifecycle (token always redacted). |

---

## Authentication

Every request carries a bearer token built from `APIFY_API_KEY`:

```http
Authorization: Bearer apify_api_your-token
Content-Type: application/json
```

The token is read **only** from the environment — it is never accepted as a tool argument and is redacted from all logs and errors. See [Security](04-security.md).

---

## The `username~actor-name` id form (read this)

The Apify REST API addresses an Actor in its path with a **tilde**: `apify~instagram-scraper`. The friendlier, human-readable form uses a **slash**: `apify/instagram-scraper`. The MCP server **auto-converts** `username/actor-name` → `username~actor-name` for you, so you can pass either:

```jsonc
// Both work — the server normalizes the slash to a tilde for the API path:
{ "actorId": "apify/instagram-hashtag-scraper" }   // recommended, readable
{ "actorId": "apify~instagram-hashtag-scraper" }   // raw API form
```

You may also pass an opaque Actor **id** (e.g. `reGe1ST3OBgYZSsZJ`) where the API accepts one.

---

## Synchronous vs. asynchronous runs

| Mode | Tool | Behavior | Limit |
|------|------|----------|-------|
| **Synchronous** | `apify_run_actor` | Blocks until the run finishes, returns the dataset items directly | Hard **300-second** server cap; `408 Request Timeout` if exceeded |
| **Asynchronous** | `apify_start_actor` → `apify_get_run` → `apify_get_dataset_items` | Returns the run object immediately; you poll status, then fetch results | No 300 s cap; runs can be long |

`APIFY_TIMEOUT_MS` is the **client-side** per-request timeout — keep it at or above the time you expect a synchronous run to take (the server still caps sync runs at ~300 s regardless). For `apify_start_actor`, `waitForFinish` has a **max of 60 seconds**.

---

## Base URL override

By default the server talks to `https://api.apify.com/v2`. Set `APIFY_API_BASE_URL` to route through a proxy, a regional gateway, or a self-hosted relay:

```json
"env": {
  "APIFY_API_KEY": "apify_api_your-token",
  "APIFY_API_BASE_URL": "https://your-proxy.example.com/v2"
}
```

> A custom base URL will see your token and traffic. Use HTTPS and only point at endpoints you trust. Keep the `/v2` path on the base — tool paths are appended to it (e.g. `/store`, `/acts/{id}/run-sync-get-dataset-items`).

---

## Robustness settings

| Setting | What it controls | Tuning advice |
|---------|------------------|---------------|
| `APIFY_TIMEOUT_MS` | How long a single HTTP call may take | Raise to `300000`+ for slow synchronous runs; lower for snappy failure detection |
| `APIFY_MAX_RETRIES` | Retries on `429`/`5xx`/timeout/network | `3` is a good default; the server backs off exponentially |

The server validates inputs, applies the timeout, retries transient failures with backoff, returns **typed errors** (auth / validation / rate_limit / timeout / server / network) parsed from Apify's `{ error: { type, message } }` shape, and **redacts the token** from every log line and error message. See [Error Handling](05-error-handling.md).

---

## Per-client configuration

### Claude Desktop

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "apify": {
      "command": "node",
      "args": ["/absolute/path/to/apify-mcp.mjs"],
      "env": {
        "APIFY_API_KEY": "apify_api_your-token",
        "APIFY_MAX_RETRIES": "3",
        "APIFY_TIMEOUT_MS": "120000"
      }
    }
  }
}
```

Restart the app after editing.

### Claude Code

Add the server via CLI or config — conceptually identical: a `command` (`node`), `args` (path to `apify-mcp.mjs`), and an `env` block carrying `APIFY_API_KEY`.

```bash
claude mcp add apify -- node /absolute/path/to/apify-mcp.mjs
```

Then set `APIFY_API_KEY` in the environment used to launch Claude Code, or in the MCP entry's `env`.

### Cursor / generic MCP host

Any MCP host that supports stdio servers can launch this one:

```jsonc
{
  "command": "node",
  "args": ["/absolute/path/to/apify-mcp.mjs"],
  "env": { "APIFY_API_KEY": "apify_api_your-token" }
}
```

---

## Prebuilt vs. installer paths

| Install | `command` | `args` |
|---------|-----------|--------|
| Prebuilt bundle | `node` | `["/absolute/path/to/apify-mcp.mjs"]` |
| Installer output | `node` | path printed by `install.sh` |

Prefer **absolute paths** in client config so the server launches regardless of working directory.

---

## Secrets handling

- Inject `APIFY_API_KEY` from your client's secret store or environment — **never** commit the real token.
- In shared/example configs, always use the literal placeholder `apify_api_your-token`.
- The server redacts the token from logs, but you are responsible for keeping the config file out of version control.

See [Security](04-security.md) and [Production Deployment](07-production-deployment.md).

> Verification needed: confirm env defaults, the base URL, and the sync run cap with <https://docs.apify.com>.
