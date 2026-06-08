# API Design & Authentication

> The base URL, two ways to authenticate, the `{ "data": ... }` response envelope (and the dataset-array exception), and the tilde Actor-id rule.

## Base URL

```
https://api.apify.com/v2
```

All endpoints are paths under this base, e.g. `https://api.apify.com/v2/users/me`. HTTPS is required.

> **Note:** Newer docs sometimes show `/v2/actors/...`; the older `/v2/acts/...` prefix is fully equivalent and still supported. This documentation uses `/acts` because it is shorter and verified live, but `/actors` works identically everywhere.

## Authentication

The API accepts a single API token, two ways.

### 1. Bearer header (recommended)

```bash
curl "https://api.apify.com/v2/users/me" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

### 2. Query parameter (`?token=`)

```bash
curl "https://api.apify.com/v2/users/me?token=$APIFY_API_KEY"
```

| Method | When to use | Caveat |
|--------|-------------|--------|
| `Authorization: Bearer <token>` | Almost always | None |
| `?token=<token>` | Browser/webhook URLs where you can't set headers | Token may be logged in URLs/proxies |

- Tokens are prefixed **`apify_api_`** followed by a long random string.
- Get or rotate one at [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations).
- A token carries your account's permissions; treat it like a password. See [Security & tokens](../05-production-patterns/04-security-and-tokens.md).

> **Warning:** Never commit a real token. Throughout these docs we use the placeholder `$APIFY_API_KEY` (or `apify_api_...`).

## The response envelope

Most endpoints wrap their payload in a `data` object:

```json
{
  "data": {
    "id": "nH2AHrwxeTRJoN5HX",
    "status": "SUCCEEDED"
  }
}
```

List endpoints wrap a paginated container in `data`:

```json
{
  "data": {
    "total": 69,
    "count": 25,
    "offset": 0,
    "limit": 25,
    "desc": false,
    "items": [ /* ... */ ]
  }
}
```

### The exception: dataset items return a raw array

The dataset-item endpoints return the items **directly as a top-level JSON array** — no `data` wrapper:

```json
[
  { "url": "https://...", "title": "..." },
  { "url": "https://...", "title": "..." }
]
```

This applies to:

- `GET /datasets/{datasetId}/items`
- `POST /acts/{actorId}/run-sync-get-dataset-items`

Pagination metadata for these comes back in **response headers** instead (`X-Apify-Pagination-Total`, `-Offset`, `-Limit`, `-Count`). See [Pagination & formats](../02-api-reference/13-pagination-and-formats.md).

## Actor & resource id conventions

| Resource | Id format | Notes |
|----------|-----------|-------|
| Actor | `username~actor-name` **or** 17-char id | UI shows `username/actor-name` (slash) |
| Run | 17-char id | From `POST /acts/{id}/runs` response |
| Dataset / KV store / queue | 17-char id | Found on the run object as `defaultDatasetId` etc. |
| Task | `username~task-name` or id | Like Actors |

> **Warning — the #1 gotcha:** Use a **tilde** in Actor and task ids inside URLs: `apify~instagram-scraper`, **not** `apify/instagram-scraper`.

## Request & response conventions

- **JSON in, JSON out.** Set `Content-Type: application/json` on `POST`/`PUT` bodies.
- **camelCase** field names (`defaultDatasetId`, `startedAt`).
- **Timestamps are ISO 8601** UTC (`2026-05-31T14:45:00.000Z`).
- **HTTP status codes are meaningful:** `200`/`201` success, `4xx` client errors, `5xx` server errors. See [Errors & rate limits](../02-api-reference/14-errors-and-rate-limits.md).

## Minimal sanity check

```bash
curl "https://api.apify.com/v2/users/me" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{ "data": { "id": "...", "username": "you", "plan": { "id": "SCALE" } } }
```

Continue to [Actors, runs & datasets](04-actors-runs-datasets.md).
