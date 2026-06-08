# Errors & Rate Limits

> The `{ "error": { "type, message } }` shape, HTTP status meanings, the ~30 req/s default limit, and how to back off.

## Error shape

Non-2xx responses replace `data` with an `error` object:

```json
{
  "error": {
    "type": "record-not-found",
    "message": "Dataset was not found"
  }
}
```

Always branch on the **HTTP status** first, then read `error.type` for specifics.

## HTTP status codes

| Status | Meaning | Typical `error.type` | Action |
|--------|---------|----------------------|--------|
| `200` / `201` | Success | — | Proceed |
| `400` | Bad request | `invalid-request` | Fix params/body |
| `401` | Bad/missing token | `token-not-found` | Check `APIFY_API_KEY` |
| `402` | Payment / limit | `usage-limit-exceeded` | Upgrade plan / wait |
| `403` | Forbidden | `insufficient-permissions` | Check ownership/scope |
| `404` | Not found | `record-not-found` | Check id (tilde? right resource?) |
| `408` | Sync run timed out | `request-timeout` | Use async run |
| `429` | Rate limited | `rate-limit-exceeded` | Back off + retry |
| `5xx` | Server error | `server-error` | Retry with backoff |

## Common mistakes that cause errors

| Symptom | Likely cause |
|---------|--------------|
| `404` on a valid Actor | Used a slash (`apify/x`) instead of tilde (`apify~x`) in the URL |
| `401` everywhere | Token not exported / quoted wrong |
| `408` on `run-sync-get-dataset-items` | Job exceeded 300s — switch to async |
| Empty array, `200` | Run produced no items, or wrong dataset id |
| `402` mid-job | Hit plan usage/credit limit |

## Rate limits

| Scope | Default limit |
|-------|---------------|
| Per resource (most endpoints) | ~**30 requests/second** |
| High-throughput endpoints (e.g. push items) | Higher (up to ~200/s) |
| Global per account | Very high (hundreds of thousands/min) |

When exceeded you get `429` with rate-limit headers:

| Header | Meaning |
|--------|---------|
| `X-RateLimit-Limit` | Allowed in the window |
| `X-RateLimit-Remaining` | Remaining |
| `Retry-After` | Seconds to wait (when present) |

## Backoff pattern

The official SDKs retry `429`/`5xx` automatically with exponential backoff. With raw HTTP, do it yourself:

```python
import time, requests

def get(url, headers, tries=5):
    for i in range(tries):
        r = requests.get(url, headers=headers)
        if r.status_code not in (429, 500, 502, 503, 504):
            return r
        wait = float(r.headers.get("Retry-After", 2 ** i))
        time.sleep(wait)
    r.raise_for_status()
```

```javascript
async function get(url, headers, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const r = await fetch(url, { headers });
    if (![429, 500, 502, 503, 504].includes(r.status)) return r;
    const wait = Number(r.headers.get('retry-after')) || 2 ** i;
    await new Promise(res => setTimeout(res, wait * 1000));
  }
  throw new Error('exhausted retries');
}
```

> **Note:** Retry only **idempotent** reads freely. Be careful retrying `POST /runs` — a retry can start a **second** run (and second charge). Prefer to read back via `runs/last` to confirm before re-posting.

See [Rate limits & retries](../05-production-patterns/02-rate-limits-and-retries.md).

Continue to [All endpoints](15-all-endpoints.md).
