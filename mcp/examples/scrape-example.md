# Example — Find an Actor and Scrape (Synchronous)

The headline workflow: search the Store, read the Actor's input schema, then run it **synchronously** and get the scraped data back in one call. The key lesson: `apify_run_actor` **blocks** until the run finishes and returns the dataset items directly.

---

## Goal

Scrape recent Instagram posts for a hashtag and summarize them, end to end.

## Prerequisite — a valid token

`APIFY_API_KEY` (starts with `apify_api_`) must be set in the MCP client's `env`. Runs consume billable platform usage, so keep `resultsLimit`/`maxItems` small while testing.

---

## Step 1 — find an Actor

```json
{ "name": "apify_search_actors", "arguments": { "search": "instagram", "limit": 5 } }
```

**Output (shape):**

```json
{
  "data": {
    "total": 2422,
    "items": [
      { "username": "apify", "name": "instagram-scraper", "title": "Instagram Scraper", "stats": { "totalUsers": 281879 } },
      { "username": "apify", "name": "instagram-hashtag-scraper", "title": "Instagram Hashtag Scraper", "stats": { "totalUsers": 58932 } }
    ]
  }
}
```

> Live-verified: `instagram` returned **2422** Actors. Prefer high-usage, official/reputable Actors. Here we pick `apify/instagram-hashtag-scraper`.

## Step 2 — read the Actor's input schema (before running)

```json
{ "name": "apify_get_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper" } }
```

**Output (relevant fields):**

```json
{
  "data": {
    "title": "Instagram Hashtag Scraper",
    "input": {
      "hashtags":     { "type": "array",   "required": true },
      "resultsType":  { "type": "string",  "enum": ["posts", "reels", "stories"], "default": "posts" },
      "resultsLimit": { "type": "integer", "default": 20 },
      "keywordSearch":{ "type": "boolean" }
    }
  }
}
```

> Live-verified: `hashtags` is **required** (array); `resultsType` defaults to `posts`; `resultsLimit` is an integer.

## Step 3 — run it synchronously and get the data

```json
{
  "name": "apify_run_actor",
  "arguments": {
    "actorId": "apify/instagram-hashtag-scraper",
    "input": { "hashtags": ["webscraping"], "resultsType": "posts", "resultsLimit": 5 },
    "maxItems": 5
  }
}
```

**Output (array of dataset items — the scraped data):**

```json
[
  {
    "id": "3...",
    "type": "Image",
    "shortCode": "C...",
    "caption": "Learning web scraping today! #webscraping",
    "hashtags": ["webscraping"],
    "url": "https://www.instagram.com/p/C.../",
    "commentsCount": 12,
    "likesCount": 340,
    "timestamp": "2024-11-02T10:15:00.000Z",
    "ownerUsername": "someaccount"
  }
]
```

> Live-verified: a synchronous run returned real Instagram post items (HTTP `201`). No polling, no separate dataset fetch — the items come straight back.

---

## cURL version

```bash
# 1) find an Actor
curl -s "https://api.apify.com/v2/store?search=instagram&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# 2) read its details / input schema
curl -s "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# 3) run it synchronously and get the items
curl -s -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?maxItems=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"hashtags":["webscraping"],"resultsType":"posts","resultsLimit":5}'
```

Note the API path uses the **tilde** form (`apify~instagram-hashtag-scraper`); the MCP tool accepts the friendlier `apify/instagram-hashtag-scraper` and converts it.

---

## Python version

```python
import os, requests

TOKEN = os.environ["APIFY_API_KEY"]
BASE = "https://api.apify.com/v2"
H = {"Authorization": f"Bearer {TOKEN}"}

# run synchronously and get items
resp = requests.post(
    f"{BASE}/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items",
    headers=H,
    params={"maxItems": 5},
    json={"hashtags": ["webscraping"], "resultsType": "posts", "resultsLimit": 5},
    timeout=300,
)
items = resp.json()
for it in items:
    print(it["likesCount"], it["url"], "-", it.get("caption", "")[:60])
```

---

## Tips

- **Sync is one call.** `apify_run_actor` blocks and returns items — ideal for quick scrapes (≤ ~300 s).
- **Read the schema first.** `apify_get_actor` tells you the required `input` fields; running blind → `400`.
- **Cap cost.** `maxItems` + `resultsLimit` bound the result count and the bill.
- **Too slow?** If the run exceeds ~300 s you'll get `408` — switch to the [async workflow](async-run-example.md).

See [Tools Reference](../docs/03-tools-reference.md) and [Agent Usage](../docs/06-agent-usage.md).
