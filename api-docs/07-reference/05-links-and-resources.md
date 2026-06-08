# Links & Resources

> Official Apify docs, SDKs, tooling, and the AgentiLab fetchable mirror.

## Official documentation

| Resource | URL |
|----------|-----|
| API reference (v2) | [docs.apify.com/api/v2](https://docs.apify.com/api/v2) |
| Platform docs | [docs.apify.com/platform](https://docs.apify.com/platform) |
| Apify Store | [apify.com/store](https://apify.com/store) |
| Console | [console.apify.com](https://console.apify.com) |
| Get / manage API tokens | [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations) |
| Pricing | [apify.com/pricing](https://apify.com/pricing) |

## SDKs & clients

| Tool | Package / Repo |
|------|----------------|
| Python API client | `pip install apify-client` — [docs.apify.com/api/client/python](https://docs.apify.com/api/client/python) |
| JS/TS API client | `npm install apify-client` — [docs.apify.com/api/client/js](https://docs.apify.com/api/client/js) |
| Apify CLI | `npm i -g apify-cli` — [docs.apify.com/cli](https://docs.apify.com/cli) |
| Apify SDK (build Actors, JS) | `npm install apify` |
| Apify SDK (build Actors, Python) | `pip install apify` |
| Crawlee (crawling library) | [crawlee.dev](https://crawlee.dev) |

## MCP servers

| Server | How |
|--------|-----|
| AgentiLab `apify-mcp` (8 tools) | `curl -fsSL https://www.agentilab.ai/prebuilt/apify.mjs -o apify-mcp.mjs` (env `APIFY_API_KEY`) |
| Official `@apify/actors-mcp-server` | `npx -y @apify/actors-mcp-server` (env `APIFY_TOKEN`) |
| Official hosted MCP | `https://mcp.apify.com` |

See [MCP server integration](../04-agent-integrations/04-mcp-server-integration.md).

## Key endpoints (quick links into this doc)

| Topic | File |
|-------|------|
| Auth & base URL | [API design & auth](../00-overview/03-api-design-and-auth.md) |
| Search the Store | [Store search](../02-api-reference/01-store-search.md) |
| Run an Actor (async) | [Run an Actor](../02-api-reference/03-run-an-actor.md) |
| Run sync (items back) | [Run sync](../02-api-reference/04-run-sync.md) |
| Poll / abort runs | [Runs](../02-api-reference/05-runs.md) |
| Read results | [Datasets](../02-api-reference/06-datasets.md) |
| Files & OUTPUT | [Key-value stores](../02-api-reference/07-key-value-stores.md) |
| Notifications | [Webhooks](../02-api-reference/10-webhooks.md) |
| Automation | [Schedules](../02-api-reference/11-schedules.md) |
| Full index | [All endpoints](../02-api-reference/15-all-endpoints.md) |

## AgentiLab fetchable mirror

Every page in this documentation is available as raw Markdown:

```
https://www.agentilab.ai/fetch/apify/api-docs/<path>
```

Examples:

```
https://www.agentilab.ai/fetch/apify/api-docs/README.md
https://www.agentilab.ai/fetch/apify/api-docs/02-api-reference/04-run-sync.md
https://www.agentilab.ai/fetch/apify/api-docs/06-recipes/01-scrape-instagram-hashtag.md
```

## Quick facts recap

| Property | Value |
|----------|-------|
| Base URL | `https://api.apify.com/v2` |
| Auth | `Authorization: Bearer $APIFY_API_KEY` (or `?token=`) |
| Token prefix | `apify_api_` |
| Actor id in paths | `username~name` (tilde) |
| Response shape | `{ "data": ... }`; dataset items are a raw array |
| Sync run cap | 300 seconds |
| Rate limit | ~30 req/s per resource |
| Run statuses | READY, RUNNING, SUCCEEDED, FAILED, ABORTING, ABORTED, TIMING-OUT, TIMED-OUT |
