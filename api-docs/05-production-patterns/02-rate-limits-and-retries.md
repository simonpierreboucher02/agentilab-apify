# Rate Limits & Retries

> The ~30 req/s per-resource limit, what `429` returns, and safe retry strategies — including the trap of retrying `POST /runs`.

## The limits

| Scope | Default |
|-------|---------|
| Per resource (most endpoints) | ~**30 requests/second** |
| High-throughput endpoints (e.g. dataset item push) | Higher (up to ~200/s) |
| Account-wide | Very high (hundreds of thousands per minute) |

Limits can be higher on larger plans. You rarely hit them with normal scraping flows; you hit them when **polling too aggressively** or fanning out reads.

## What `429` looks like

```http
HTTP/1.1 429 Too Many Requests
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 0
Retry-After: 2
```

```json
{ "error": { "type": "rate-limit-exceeded", "message": "..." } }
```

## Exponential backoff

```python
import time, random, requests

def call(method, url, headers, **kw):
    for attempt in range(6):
        r = requests.request(method, url, headers=headers, **kw)
        if r.status_code not in (429, 500, 502, 503, 504):
            return r
        retry_after = r.headers.get("Retry-After")
        wait = float(retry_after) if retry_after else min(2 ** attempt, 30)
        wait += random.uniform(0, 0.5)        # jitter
        time.sleep(wait)
    r.raise_for_status()
    return r
```

```javascript
async function call(url, init, max = 6) {
  for (let attempt = 0; attempt < max; attempt++) {
    const r = await fetch(url, init);
    if (![429, 500, 502, 503, 504].includes(r.status)) return r;
    const ra = r.headers.get('retry-after');
    const wait = (ra ? Number(ra) : Math.min(2 ** attempt, 30)) + Math.random() * 0.5;
    await new Promise(res => setTimeout(res, wait * 1000));
  }
  throw new Error('rate-limit retries exhausted');
}
```

## The SDK does this for you

Both `apify-client` SDKs retry `429`/`5xx` automatically with exponential backoff. Tune it:

```python
ApifyClient(token="...", max_retries=8, min_delay_between_retries_millis=500)
```

```javascript
new ApifyClient({ token: '...', maxRetries: 8, minDelayBetweenRetriesMillis: 500 });
```

## Retry safety by method

| Method | Safe to retry? | Note |
|--------|----------------|------|
| `GET` (reads) | Yes | Idempotent |
| `PUT` | Usually | Overwrites to same state |
| `DELETE` | Usually | Already-gone is fine |
| `POST /acts/{id}/runs` | **Be careful** | A blind retry can start a **second** run (and second charge) |

> **Warning — double-run trap:** If `POST /runs` times out client-side, don't immediately re-POST. Instead check `GET /acts/{actorId}/runs?limit=1&desc=true` to see whether a run already started, or pass a stable idempotency strategy (e.g. dedupe by your own job key in the input).

## Reduce load instead of fighting limits

| Instead of | Do |
|------------|-----|
| Polling every 1s | Poll every 5s with backoff, or use a webhook |
| Fetching all fields | Use `fields=` to shrink payloads |
| Many small dataset reads | Read in pages of `limit=1000` |
| Many concurrent runs | Batch inputs into one run where the Actor supports it |

Continue to [Cost control](03-cost-control.md).
