# Actor Builds

> A **build** is a compiled, versioned image of an Actor. You pick a build when you run; the build carries the input schema. `GET /actor-builds`, `GET /acts/{actorId}/builds`.

## What a build is

Each time an Actor's source changes, Apify compiles a **build** — a Docker image tagged (e.g. `latest`, `beta`) and numbered (e.g. `0.1.3`). When you run an Actor you implicitly use `latest`, or you can pin a specific build with the `build` query param.

## List builds of an Actor

```
GET /acts/{actorId}/builds
```

```bash
curl "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/builds?limit=5&desc=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "items": [
      { "id": "bd123...", "status": "SUCCEEDED", "buildNumber": "0.1.34",
        "tag": "latest", "finishedAt": "2026-05-20T08:00:00.000Z" }
    ]
  }
}
```

## List all your builds

```
GET /actor-builds
```

## Get one build (and its input schema)

```
GET /actor-builds/{buildId}
```

The build detail includes `inputSchema` — the JSON Schema describing exactly which fields the Actor accepts, their types, defaults, and which are required. This is the authoritative source for an Actor's input.

```bash
curl -s "https://api.apify.com/v2/actor-builds/bd123..." \
  -H "Authorization: Bearer $APIFY_API_KEY" | jq '.data.inputSchema.properties | keys'
```

| Field | Meaning |
|-------|---------|
| `status` | `READY`/`RUNNING`/`SUCCEEDED`/`FAILED` (builds have their own lifecycle) |
| `buildNumber` | Semantic-ish version |
| `tag` | e.g. `latest` |
| `inputSchema` | JSON Schema of the Actor input |
| `usageTotalUsd` | Cost of the build itself |

## Trigger a build (Actors you own)

```
POST /acts/{actorId}/builds
```

| Param | Description |
|-------|-------------|
| `version` | Source version number to build (e.g. `0.1`) |
| `tag` | Tag to assign (e.g. `latest`) |
| `useCache` | Reuse Docker layers |
| `waitForFinish` | Block up to N seconds |

```bash
curl -X POST "https://api.apify.com/v2/acts/you~my-actor/builds?version=0.1&tag=latest&waitForFinish=60" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Pin a build when running

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs?build=0.1.34" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"] }'
```

> **Note:** Pin a build (`build=0.1.34` or a stable tag like `beta`) in production so a Store-side update doesn't silently change behavior. Use `latest` only when you want automatic updates.

## Other build operations

| Endpoint | Effect |
|----------|--------|
| `POST /actor-builds/{buildId}/abort` | Cancel a running build |
| `GET /actor-builds/{buildId}/log` | Build log |

## Python / JS

```python
build = client.build("bd123...").get()
print(list(build["inputSchema"]["properties"].keys()))
```

```javascript
const build = await client.build('bd123...').get();
console.log(Object.keys(build.inputSchema.properties));
```

Continue to [Pagination & formats](13-pagination-and-formats.md).
