# Your First Run

> Run an Actor **synchronously** and get the scraped rows back in a single request — no polling, no extra calls.

## The one-call quickstart

`POST /acts/{actorId}/run-sync-get-dataset-items` starts the Actor, waits for it to finish, and returns its dataset items directly as a JSON array.

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 3 }'
```

Response (HTTP `201`) — a **raw array** (no `data` wrapper):

```json
[
  {
    "id": "3...",
    "type": "Image",
    "caption": "Good boy 🐶",
    "url": "https://www.instagram.com/p/Cxxxxxx/",
    "likesCount": 1820,
    "timestamp": "2026-05-30T09:12:00.000Z"
  }
]
```

That's it — you scraped real Instagram data with one HTTP call.

> **Note:** The path uses the **tilde** form `apify~instagram-hashtag-scraper`. The request body **is** the Actor's input. The response is the dataset items, not a run object.

## In Python

```python
from apify_client import ApifyClient

client = ApifyClient(token="apify_api_...")

run = client.actor("apify/instagram-hashtag-scraper").call(
    run_input={"hashtags": ["puppies"], "resultsLimit": 3}
)

for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(item["url"], item["likesCount"])
```

> The SDK accepts the **slash** form (`apify/instagram-hashtag-scraper`) — it converts to the tilde form for you.

## In JavaScript

```javascript
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

const run = await client.actor('apify/instagram-hashtag-scraper').call({
  hashtags: ['puppies'],
  resultsLimit: 3,
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(items);
```

## What just happened

1. You started a run of the Actor with your input.
2. Apify spun up a container, scraped, and wrote rows to the run's default dataset.
3. The sync endpoint blocked until the run reached a terminal status, then streamed the rows back.

## When the sync endpoint isn't enough

The synchronous call has a **hard 300-second limit**. For longer jobs, start the run asynchronously and poll:

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 1000 }'
```

See [Run an Actor](../02-api-reference/03-run-an-actor.md) and the [Run-and-poll recipe](../06-recipes/03-run-and-poll-async.md).

Continue to [Environment variables](04-environment-variables.md).
