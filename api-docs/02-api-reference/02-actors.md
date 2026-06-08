# Actors

> `GET /acts` (your Actors) and `GET /acts/{actorId}` (Actor detail, incl. `defaultRunOptions` and input schema).

## List your Actors

```
GET /acts
```

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `my` | bool | `false` | If `true`, only Actors you own |
| `limit` | int | 1000 | Page size |
| `offset` | int | 0 | Skip |
| `desc` | bool | `false` | Reverse order |
| `sortBy` | string | — | `createdAt` or `stats.lastRunStartedAt` |

```bash
curl "https://api.apify.com/v2/acts?my=1&limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "total": 4,
    "items": [
      { "id": "abc123...", "name": "my-scraper", "username": "you", "createdAt": "..." }
    ]
  }
}
```

> **Note:** `GET /acts` lists Actors **you own or have added**. To discover public Actors, use [`GET /store`](01-store-search.md).

## Get one Actor

```
GET /acts/{actorId}
```

`actorId` is `username~name` (tilde) or a 17-char id.

```bash
curl "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "id": "reGe1ST3OBgYZSsZJ",
    "name": "instagram-hashtag-scraper",
    "username": "apify",
    "title": "Instagram Hashtag Scraper",
    "defaultRunOptions": { "build": "latest", "timeoutSecs": 3600, "memoryMbytes": 4096 },
    "exampleRunInput": { "body": "{\"hashtags\":[\"puppies\"]}", "contentType": "application/json" },
    "versions": [ { "versionNumber": "0.0", "buildTag": "latest" } ],
    "stats": { "totalRuns": 987654, "totalUsers": 32100 }
  }
}
```

### Key fields

| Field | Use |
|-------|-----|
| `defaultRunOptions` | `build` / `timeoutSecs` / `memoryMbytes` applied if you don't override at run time |
| `exampleRunInput` | A ready-to-copy sample input |
| `versions` | Source versions and their build tags |
| `stats` | Popularity |

## Finding the input schema

The set of fields an Actor accepts (its **input schema**) is part of the Actor's build. The quickest ways to learn it:

1. Read `exampleRunInput` from `GET /acts/{actorId}`.
2. Read the Actor's README / input tab on its [Store listing](https://apify.com/store).
3. Fetch the latest build (see [Actor builds](12-actor-builds.md)) — the build includes the JSON input schema.

> **Note:** Apify does **not** validate unknown input fields strictly for most Actors, but providing fields outside the schema usually has no effect. Match the schema for predictable results.

## Other Actor sub-resources

| Endpoint | Returns |
|----------|---------|
| `GET /acts/{actorId}/versions` | All source versions |
| `GET /acts/{actorId}/builds` | Build history (see [Actor builds](12-actor-builds.md)) |
| `GET /acts/{actorId}/runs` | Runs of this specific Actor |
| `GET /acts/{actorId}/webhooks` | Webhooks attached to this Actor |

## Python / JS

```python
actor = client.actor("apify/instagram-hashtag-scraper").get()
print(actor["defaultRunOptions"])
```

```javascript
const actor = await client.actor('apify/instagram-hashtag-scraper').get();
console.log(actor.defaultRunOptions);
```

Continue to [Run an Actor](03-run-an-actor.md).
