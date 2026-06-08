# Async Runs & Webhooks

> The production-grade pattern: start runs asynchronously, get notified by webhook, process results idempotently. No long-held connections, no polling at scale.

## Why not sync in production

The synchronous endpoint is great for short, interactive jobs but:

- Caps at **300 seconds** (HTTP `408` beyond that).
- Holds an HTTP connection open — fragile across proxies/load balancers.
- Doesn't scale to many concurrent long jobs.

For anything non-trivial, **start async + webhook**.

## The pattern

```
POST /acts/{id}/runs  (+ ad-hoc webhook)   → 201 { runId, defaultDatasetId }
        ⋮ (Apify runs the Actor) ⋮
Apify → POST https://you/apify-webhook  { eventType: SUCCEEDED, resource: { id, defaultDatasetId } }
You   → GET /datasets/{defaultDatasetId}/items  → process
```

## 1. Start with an ad-hoc webhook

```bash
WEBHOOKS=$(printf '[{"eventTypes":["ACTOR.RUN.SUCCEEDED","ACTOR.RUN.FAILED"],"requestUrl":"https://you.example.com/apify-webhook"}]' | base64)

curl -X POST "https://api.apify.com/v2/acts/apify~website-content-crawler/runs?timeout=1800&memory=4096&webhooks=$WEBHOOKS" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "startUrls": [{ "url": "https://docs.apify.com" }], "maxCrawlPages": 500 }'
```

Or register a **persistent** webhook once (`POST /webhooks`) scoped to the Actor — see [Webhooks](../02-api-reference/10-webhooks.md).

## 2. Receive and process

```javascript
app.post('/apify-webhook', (req, res) => {
  res.status(200).end();                 // ACK fast — don't block Apify

  const { eventType, eventData, resource } = req.body;
  if (eventType === 'ACTOR.RUN.SUCCEEDED') {
    enqueueJob({ runId: resource.id, datasetId: resource.defaultDatasetId });
  } else if (eventType === 'ACTOR.RUN.FAILED') {
    alertOps(resource.id);
  }
});
```

## 3. Idempotency & verification

| Concern | Handling |
|---------|----------|
| **Duplicate deliveries** | Webhooks may fire more than once — key processing by `runId`, skip if already done |
| **Authenticity** | Put a secret in `requestUrl` (`?secret=...`) and/or re-`GET /actor-runs/{id}` to confirm before trusting |
| **Out-of-order** | Don't assume order; always re-fetch run state if it matters |

```javascript
const seen = new Set();
function enqueueJob({ runId, datasetId }) {
  if (seen.has(runId)) return;           // idempotent
  seen.add(runId);
  // verify, then fetch + process
}
```

## Fallback: polling

If you can't expose a public webhook URL, poll — but back off and cap:

```python
import time
run = client.actor("apify/website-content-crawler").start(run_input={...}, timeout_secs=1800)
run_id, ds = run["id"], run["defaultDatasetId"]

delay = 5
while True:
    s = client.run(run_id).get()["status"]
    if s in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
        break
    time.sleep(delay)
    delay = min(delay * 1.5, 30)        # back off to 30s
```

> **Tip:** `client.run(id).wait_for_finish()` / `client.run(id).waitForFinish()` does this efficiently for you in the SDKs.

## When to use what

| Scenario | Use |
|----------|-----|
| Interactive, < 5 min | Sync endpoint |
| Background, public URL available | Async + webhook |
| Background, no public URL | Async + polling (backoff) |
| Recurring | Schedule + webhook |

Continue to [Rate limits & retries](02-rate-limits-and-retries.md).
