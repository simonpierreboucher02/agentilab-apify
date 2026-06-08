# Authentication

> Pass your token as `Authorization: Bearer $APIFY_API_KEY` (preferred) or `?token=`. Same token, two transports.

## Bearer header (recommended)

```bash
curl "https://api.apify.com/v2/acts" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```python
from apify_client import ApifyClient
client = ApifyClient(token="apify_api_...")  # or os.environ["APIFY_API_KEY"]
me = client.user("me").get()
```

```javascript
import { ApifyClient } from 'apify-client';
const client = new ApifyClient({ token: process.env.APIFY_API_KEY });
const me = await client.user('me').get();
```

## Query parameter (`?token=`)

Useful when you can't set headers — e.g. a webhook target URL or a browser download link:

```bash
curl "https://api.apify.com/v2/datasets/DATASET_ID/items?token=$APIFY_API_KEY&format=csv"
```

> **Warning:** Query tokens can leak into server logs, browser history, and proxy logs. Prefer the header everywhere except links you intentionally need to be self-authenticating.

## Choosing a transport

| Situation | Use |
|-----------|-----|
| Server-to-server API calls | `Authorization: Bearer` header |
| Webhook `requestUrl` / shareable download links | `?token=` |
| Client-side / browser code | **Neither** — proxy through your backend (see [Security & tokens](../05-production-patterns/04-security-and-tokens.md)) |

## What auth errors look like

| Status | Meaning | Fix |
|--------|---------|-----|
| `401` | Token missing/invalid | Check `APIFY_API_KEY`, no extra whitespace/quotes |
| `403` | Valid token, but forbidden or over a plan limit | Check resource ownership / plan |

```json
{ "error": { "type": "token-not-found", "message": "Authentication token is not valid." } }
```

## Public Actors need a token too

Even public Store Actors require a valid token to **run** (the run is billed to you) and to **read** the resulting dataset. There are no anonymous calls to `api.apify.com`.

Continue to [Your first run](03-first-run.md).
