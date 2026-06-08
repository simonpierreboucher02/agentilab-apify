# Apify as an LLM Agent Tool

> Wrap Apify in a function/tool an LLM can call to scrape the live web on demand. The sync endpoint makes this a single round-trip.

## Why Apify fits agents well

- A single `run-sync-get-dataset-items` call returns ready-to-use rows.
- The **Store** means there's already an Actor for most sites — no scraper code.
- Cost is boundable (`maxItems`, `timeout`) so a runaway agent can't blow the budget.

## Tool design

Give the model a small, safe surface: a fixed Actor (or a tiny allowlist) and constrained args.

```json
{
  "name": "scrape_instagram_hashtag",
  "description": "Scrape recent public Instagram posts for a hashtag. Returns post URLs, captions, and like counts.",
  "parameters": {
    "type": "object",
    "properties": {
      "hashtag": { "type": "string", "description": "Hashtag without the # sign" },
      "limit":   { "type": "integer", "description": "Max posts (1-100)", "default": 20 }
    },
    "required": ["hashtag"]
  }
}
```

## Tool implementation (Python)

```python
from apify_client import ApifyClient
client = ApifyClient(token=os.environ["APIFY_API_KEY"])

def scrape_instagram_hashtag(hashtag: str, limit: int = 20) -> list[dict]:
    limit = max(1, min(limit, 100))
    run = client.actor("apify/instagram-hashtag-scraper").call(
        run_input={"hashtags": [hashtag], "resultsLimit": limit},
        memory_mbytes=2048, timeout_secs=120, max_items=limit,
    )
    items = client.dataset(run["defaultDatasetId"]).list_items(
        fields="url,caption,likesCount", clean=True
    ).items
    return items[:limit]
```

## Tool implementation (TypeScript)

```typescript
import { ApifyClient } from 'apify-client';
const client = new ApifyClient({ token: process.env.APIFY_API_KEY! });

export async function scrapeInstagramHashtag(hashtag: string, limit = 20) {
  const n = Math.max(1, Math.min(limit, 100));
  const run = await client.actor('apify/instagram-hashtag-scraper').call(
    { hashtags: [hashtag], resultsLimit: n },
    { memory: 2048, timeout: 120, maxItems: n },
  );
  const { items } = await client.dataset(run.defaultDatasetId)
    .listItems({ fields: ['url', 'caption', 'likesCount'], clean: true });
  return items.slice(0, n);
}
```

## A generic "run any allowlisted Actor" tool

For more flexible agents, expose Actor + JSON input, but allowlist Actors and force cost caps:

```python
ALLOWED = {"apify/instagram-hashtag-scraper", "apify/google-search-scraper",
           "compass/crawler-google-places", "apify/website-content-crawler"}

def run_actor(actor: str, actor_input: dict, max_items: int = 50) -> list[dict]:
    if actor not in ALLOWED:
        raise ValueError(f"actor not allowed: {actor}")
    run = client.actor(actor).call(
        run_input=actor_input, max_items=min(max_items, 200), timeout_secs=120
    )
    return client.dataset(run["defaultDatasetId"]).list_items(clean=True).items
```

## Best practices for agent tools

| Practice | Why |
|----------|-----|
| Use `run-sync-get-dataset-items` / `.call()` | One round-trip; no polling loop in the agent |
| Always set `maxItems` + `timeout` | Bounds latency and cost |
| Use `fields=` to trim output | Smaller tool result → fewer tokens |
| Allowlist Actors | Stops the model from running expensive/unknown Actors |
| Return a compact summary, not raw HTML | Better for the model's context window |

> **Note:** Prefer the [MCP server](04-mcp-server-integration.md) when your agent framework speaks MCP — it gives the model search + run + fetch tools out of the box.

Continue to [Web scraping for RAG](02-web-scraping-for-rag.md).
