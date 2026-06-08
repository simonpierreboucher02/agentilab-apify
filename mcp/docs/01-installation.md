# 01 — Installation

This guide installs the **Apify MCP server** and connects it to an MCP client (Claude Desktop, Claude Code, Cursor, etc.). There is **no `git clone`** — you install straight from AgentiLab. The server is the standalone Node.js package `apify-mcp` (Node ≥ 18, stdio transport).

---

## Prerequisites

| Requirement | Notes |
|-------------|-------|
| **Node.js 18+** | Required for both install paths. Check with `node --version`. |
| **An Apify API token** | See below (starts with `apify_api_`). |
| **An Apify account with usage** | Runs consume platform usage (compute units etc.) billed to your account. A free plan works for testing. |
| **An MCP client** | Claude Desktop, Claude Code, Cursor, or any MCP-capable host. |

---

## Step 1 — Create an Apify account & get the token

1. Sign up at **<https://console.apify.com>** (a free plan is enough to start).
2. Go to **Settings → Integrations** (**<https://console.apify.com/settings/integrations>**).
3. Copy your **Personal API token** — it starts with **`apify_api_`**. **Store it securely.**

> You will reference this token via the `APIFY_API_KEY` environment variable. Never paste it into a file committed to version control. Use the placeholder `apify_api_your-token` in shared configs.

---

## Step 2 — Install the server

### Option A — Prebuilt single-file bundle (Node only, recommended)

The fastest path. Downloads one self-contained ES module.

```bash
curl -fsSL https://www.agentilab.ai/prebuilt/apify.mjs -o apify-mcp.mjs
```

Verify it runs (it will wait for MCP stdio input — press Ctrl-C to exit):

```bash
APIFY_API_KEY=apify_api_your-token node apify-mcp.mjs
```

No dependency install, no build step. Just Node.

### Option B — One-command installer

```bash
curl -fsSL https://www.agentilab.ai/fetch/apify/install.sh | bash
```

The installer will:

1. Fetch the `apify-mcp` package into a working directory.
2. Install dependencies if required.
3. Print the absolute path to run (e.g. the `apify-mcp.mjs` bundle or an entry script).

Note the absolute path — you will use it in your client config.

---

## Step 3 — Smoke test

Confirm the server starts and your token is accepted. Start it with a valid token and watch for a clean startup (no auth error). With `LOG_LEVEL=debug`, you will see initialization logs (the token always redacted).

```bash
APIFY_API_KEY=apify_api_your-token LOG_LEVEL=debug node apify-mcp.mjs
```

If you see a `401`-related message, your token is missing or invalid — recheck Step 1.

---

## Step 4 — Connect to your MCP client

### Claude Desktop

Edit `claude_desktop_config.json`:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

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

Restart Claude Desktop. The `apify` tools should appear in the tool list.

### Claude Code

Use the MCP add command, or edit your project/user MCP config to point at the same `command`/`args`/`env`:

```bash
claude mcp add apify -- node /absolute/path/to/apify-mcp.mjs
```

Then set `APIFY_API_KEY` in the launch environment or the MCP entry's `env`. See [Configuration](02-configuration.md) for per-client details.

### Cursor

Add an MCP server entry with the same `command`/`args`/`env` shape in Cursor's MCP settings.

---

## Step 5 — Verify the tools

Ask your agent to call `apify_search_actors` with a broad term — a successful response lists Actors from the public Store, confirming the full chain (token + connectivity + tool) works.

```json
{ "name": "apify_search_actors", "arguments": { "search": "instagram", "limit": 5 } }
```

A non-empty list of Actors means the token is valid and the server is wired up correctly.

> A `401` means the token is missing or invalid — go back to Step 1. An empty list for a common term usually means the search term was too narrow; try a broader keyword.

---

## Step 6 — Run your first scrape (optional)

To confirm end-to-end, run a small synchronous scrape (this consumes a little platform usage):

```json
{
  "name": "apify_run_actor",
  "arguments": {
    "actorId": "apify/instagram-hashtag-scraper",
    "input": { "hashtags": ["webscraping"], "resultsType": "posts", "resultsLimit": 3 }
  }
}
```

It blocks until the run finishes (a few seconds to a couple of minutes) and returns the scraped items. Keep `resultsLimit` small to keep cost low.

---

## Next steps

- [02 — Configuration](02-configuration.md) — all env vars, base URL, robustness settings.
- [03 — Tools Reference](03-tools-reference.md) — the 8 tools in detail.

> Verification needed: confirm the install URLs and token-creation flow with <https://docs.apify.com>.
