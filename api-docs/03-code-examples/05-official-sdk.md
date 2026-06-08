# Official SDK (`apify-client`)

> Apify maintains thin, well-typed clients for Python and JavaScript/TypeScript that wrap every REST endpoint and add retries, pagination, and convenience helpers.

## The two clients

| Language | Package | Import |
|----------|---------|--------|
| Python | `apify-client` | `from apify_client import ApifyClient` |
| JS / TS | `apify-client` | `import { ApifyClient } from 'apify-client'` |

```bash
pip install apify-client          # Python
npm install apify-client          # JavaScript / TypeScript
```

## Why use the SDK over raw HTTP

| Feature | What you get |
|---------|--------------|
| **Auto retries** | `429`/`5xx` retried with exponential backoff |
| **Pagination helpers** | `iterate_items()` / lazy iteration over big datasets |
| **Resource clients** | `client.actor(id)`, `client.run(id)`, `client.dataset(id)`, `client.key_value_store(id)`, `client.task(id)`, `client.store()` |
| **`.call()`** | Start + wait + return run in one method |
| **Id normalization** | Accepts the slash form (`apify/x`) and converts to tilde |
| **Sync & async** | Python has `ApifyClient` and `ApifyClientAsync` |

## The resource-client pattern

Both SDKs follow the same shape: a top-level client exposes **collection clients** (lists/creates) and **resource clients** (one object).

```python
client.actors()         # collection: list/create Actors
client.actor("id")      # resource:  get/run/builds of one Actor
client.runs()           # collection: list runs
client.run("id")        # resource:  get/abort/wait one run
client.datasets()       # collection
client.dataset("id")    # resource:  items, push, iterate
client.key_value_stores()
client.key_value_store("id")
client.tasks() / client.task("id")
client.store()          # Store search
client.schedules() / client.webhooks()
```

```javascript
client.actors();  client.actor('id');
client.runs();    client.run('id');
client.datasets();client.dataset('id');
client.keyValueStores(); client.keyValueStore('id');
client.tasks();   client.task('id');
client.store();
client.schedules(); client.webhooks();
```

## End-to-end (Python)

```python
from apify_client import ApifyClient
client = ApifyClient(token="apify_api_...")

run = client.actor("apify/instagram-hashtag-scraper").call(
    run_input={"hashtags": ["puppies"]}, max_items=100
)
print("status:", run["status"], "cost:", run["usageTotalUsd"])

for item in client.dataset(run["defaultDatasetId"]).iterate_items(clean=True):
    print(item["url"])
```

## End-to-end (JS/TS)

```javascript
import { ApifyClient } from 'apify-client';
const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

const run = await client.actor('apify/instagram-hashtag-scraper').call(
  { hashtags: ['puppies'] }, { maxItems: 100 },
);
const { items } = await client.dataset(run.defaultDatasetId).listItems({ clean: true });
console.log(run.status, run.usageTotalUsd, items.length);
```

## Configuring the client

```python
ApifyClient(token="...", max_retries=8, min_delay_between_retries_millis=500, timeout_secs=360)
```

```javascript
new ApifyClient({ token: '...', maxRetries: 8, minDelayBetweenRetriesMillis: 500, timeoutSecs: 360 });
```

> **Note:** Bump `timeout_secs`/`timeoutSecs` above 300 when using `.call()` against the synchronous endpoints so the client doesn't time out before the server's 300s cap.

## Other official tooling

- **Apify CLI** (`npm i -g apify-cli`) — `apify call`, `apify push`, local Actor dev.
- **Apify SDK** (`apify` for JS, `apify` for Python) — for **building** Actors that run *on* the platform (different from `apify-client`, which calls the API from *outside*).
- **MCP server** — see [MCP server integration](../04-agent-integrations/04-mcp-server-integration.md).

Continue to [Node backend](06-node-backend.md).
