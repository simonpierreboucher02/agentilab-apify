# Run Sync

> `POST /acts/{actorId}/run-sync-get-dataset-items` (rows back directly) and `POST /acts/{actorId}/run-sync` (run object back). Both block until the run finishes. Hard 300s cap.

## run-sync-get-dataset-items (the one you want)

```
POST /acts/{actorId}/run-sync-get-dataset-items
```

Starts the run, **waits** for it to finish, and returns the run's dataset items **directly** — a raw JSON array (no `data` envelope), HTTP `201`.

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?maxItems=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 5 }'
```

```json
[
  { "id": "3...", "type": "Image", "url": "https://www.instagram.com/p/...", "likesCount": 1820 }
]
```

### Query parameters

| Param | Type | Description |
|-------|------|-------------|
| `timeout` | number | Run timeout (seconds) |
| `memory` | number | Memory in MB (power of 2, min 128) |
| `build` | string | Build tag/number (default `latest`) |
| `maxItems` | number | Cost cap for pay-per-result Actors |
| `format` | string | `json` (default), `jsonl`, `csv`, `xlsx`, `xml`, `html`, `rss` |
| `clean` | bool | Skip empty items and hidden (`#`) fields |
| `fields` | string | Comma-separated fields to include |
| `omit` | string | Comma-separated fields to exclude |
| `unwind` | string | Expand a nested array field into separate items |
| `flatten` | string | Flatten nested objects (dot keys) |
| `limit` / `offset` | number | Slice the returned items |
| `desc` | bool | Reverse order |

> **Warning — 300-second hard cap.** If the run isn't done in 300s you get HTTP `408`. The endpoint warns it "might be impossible to maintain an idle HTTP connection for a long period" — set generous client read timeouts, and for long jobs use [async runs](03-run-an-actor.md) instead.

### Get a specific format

```bash
# CSV straight to a file
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?format=csv&maxItems=20" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"] }' -o puppies.csv
```

## run-sync (returns the run, not items)

```
POST /acts/{actorId}/run-sync
```

Same blocking behavior, but the body returned is the **run object** (with status, dataset ids, and the `OUTPUT` record from the key-value store if the Actor sets one). Use it when you want the `OUTPUT` record rather than dataset rows.

| Param | Description |
|-------|-------------|
| `outputRecordKey` | KV-store key to return (default `OUTPUT`) |
| `timeout`, `memory`, `build`, `maxItems` | Same as above |

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~some-actor/run-sync" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "input": "value" }'
```

## `runs/last` helpers

Convenience endpoints that target the **most recent run** of an Actor:

| Endpoint | Returns |
|----------|---------|
| `GET /acts/{actorId}/runs/last` | The last run object |
| `GET /acts/{actorId}/runs/last/dataset/items` | The last run's dataset items |
| `GET /acts/{actorId}/runs/last/key-value-store/records/OUTPUT` | The last run's `OUTPUT` record |

Filter by status with `?status=SUCCEEDED`:

```bash
curl "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs/last/dataset/items?status=SUCCEEDED&limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> **Note:** `runs/last` is handy for schedules — let a schedule run the Actor, then read `runs/last/dataset/items` from your app.

## Python / JS

```python
# call() = start + wait, returns the run; then read items
run = client.actor("apify/instagram-hashtag-scraper").call(run_input={"hashtags": ["puppies"]})
items = client.dataset(run["defaultDatasetId"]).list_items().items
```

```javascript
const run = await client.actor('apify/instagram-hashtag-scraper').call({ hashtags: ['puppies'] });
const { items } = await client.dataset(run.defaultDatasetId).listItems();
```

> The SDK `.call()` method waits for completion and is the idiomatic equivalent of the sync endpoints.

## When to use which

| Goal | Endpoint |
|------|----------|
| Short job, want rows in one call | `run-sync-get-dataset-items` |
| Short job, want the `OUTPUT` record | `run-sync` |
| Long job | [async `runs`](03-run-an-actor.md) + poll/webhook |

Continue to [Runs](05-runs.md).
