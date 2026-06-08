# Run an Actor (Async)

> `POST /acts/{actorId}/runs` — start a run and return immediately with the run object. The body **is** the Actor input.

## Endpoint

```
POST /acts/{actorId}/runs
```

- **Path:** `actorId` = `username~name` (tilde) or 17-char id.
- **Body:** JSON Actor input (set `Content-Type: application/json`).
- **Returns:** HTTP `201` with the run object, initially in `READY` or `RUNNING` status.

## Query parameters

| Param | Type | Description |
|-------|------|-------------|
| `timeout` | number | Run timeout in **seconds**; default = Actor's `defaultRunOptions.timeoutSecs` |
| `memory` | number | Memory in **MB** (power of 2, min 128); overrides default |
| `build` | string | Build tag or number to run (default `latest`) |
| `maxItems` | number | Max billable dataset items (pay-per-result Actors); exposed to the Actor as `ACTOR_MAX_PAID_DATASET_ITEMS` |
| `maxTotalChargeUsd` | number | Hard $ ceiling for the run |
| `waitForFinish` | number | Seconds (0–60) to block waiting for a terminal status before returning |
| `webhooks` | string | Base64-encoded ad-hoc webhooks for this run |

## Example

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs?timeout=300&memory=2048&maxItems=500" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies", "kittens"], "resultsLimit": 500 }'
```

Response (`201`):

```json
{
  "data": {
    "id": "HG7ML7M8z78YcAPEB",
    "actId": "reGe1ST3OBgYZSsZJ",
    "status": "READY",
    "startedAt": "2026-05-31T10:00:00.000Z",
    "finishedAt": null,
    "defaultDatasetId": "9RnzPm2g6yabc123",
    "defaultKeyValueStoreId": "Kd3aLpQ9xyz789",
    "defaultRequestQueueId": "Rq8sT2vWuvw456",
    "options": { "build": "latest", "timeoutSecs": 300, "memoryMbytes": 2048, "maxItems": 500 },
    "containerUrl": "https://...apify.actor"
  }
}
```

Capture `id`, `defaultDatasetId`, and `defaultKeyValueStoreId` immediately — you'll use them to poll and fetch results.

## `waitForFinish`: a lightweight sync option

`waitForFinish` makes the server hold the request open up to N seconds (max **60**) and return the run with a terminal status if it finishes in time — otherwise it returns the current transitional status.

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs?waitForFinish=60" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 5 }'
```

> **Note:** `waitForFinish` returns the **run object**, not the items. To get items in one call, use [`run-sync-get-dataset-items`](04-run-sync.md) instead.

## The poll loop

After starting, poll `GET /actor-runs/{runId}` until `status` is terminal, then read the dataset:

```bash
RUN=$(curl -s -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 50 }')
RUN_ID=$(echo "$RUN" | jq -r .data.id)
DS=$(echo "$RUN" | jq -r .data.defaultDatasetId)

while :; do
  S=$(curl -s "https://api.apify.com/v2/actor-runs/$RUN_ID" -H "Authorization: Bearer $APIFY_API_KEY" | jq -r .data.status)
  echo "status=$S"; case "$S" in SUCCEEDED|FAILED|ABORTED|TIMED-OUT) break;; esac; sleep 5
done

curl -s "https://api.apify.com/v2/datasets/$DS/items" -H "Authorization: Bearer $APIFY_API_KEY"
```

See the full [Run-and-poll recipe](../06-recipes/03-run-and-poll-async.md).

## Python / JS

```python
# Start (no wait):
run = client.actor("apify/instagram-hashtag-scraper").start(
    run_input={"hashtags": ["puppies"]}, timeout_secs=300, memory_mbytes=2048, max_items=500
)
# Later: wait + fetch
client.run(run["id"]).wait_for_finish()
items = client.dataset(run["defaultDatasetId"]).list_items().items
```

```javascript
const run = await client.actor('apify/instagram-hashtag-scraper').start(
  { hashtags: ['puppies'] },
  { timeout: 300, memory: 2048, maxItems: 500 },
);
await client.run(run.id).waitForFinish();
const { items } = await client.dataset(run.defaultDatasetId).listItems();
```

## Other ways to start runs

| Endpoint | Starts |
|----------|--------|
| `POST /acts/{actorId}/runs` | This Actor (latest or specified build) |
| `POST /actor-tasks/{taskId}/runs` | A saved task (Actor + preset input) — see [Actor tasks](09-actor-tasks.md) |

Continue to [Run sync](04-run-sync.md).
