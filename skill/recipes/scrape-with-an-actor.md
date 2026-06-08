# Recipe — Scrape with an Actor (Synchronous)

## Goal

Run an Actor **synchronously** and get the scraped dataset items back in one call.

## When

Quick scrapes that finish within ~300 seconds. The primary, simplest path.

## Inputs

| Input | Example |
|-------|---------|
| `actorId` | `apify/instagram-hashtag-scraper` |
| `input` | The Actor input (from its schema) |
| `maxItems` | Item cap (controls cost) |

## Steps

1. **Read the schema** with `apify_get_actor` so your `input` is valid.
2. Build the `input` matching the Actor's required fields and types.
3. Call `apify_run_actor` with `actorId`, `input`, and `maxItems`.
4. The call **blocks** until the run finishes and returns the dataset items.
5. Use the items; report the Actor, item count, and a summary.

## Example

### Step 1 — read the schema

```json
{ "name": "apify_get_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper" } }
```

> `hashtags` is required (array); `resultsType` is `posts`/`reels`/`stories` (default `posts`); `resultsLimit` is an integer.

### Step 2 — run synchronously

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

**Output (array of scraped items):**

```json
[
  {
    "shortCode": "C...",
    "caption": "Learning web scraping today! #webscraping",
    "hashtags": ["webscraping"],
    "url": "https://www.instagram.com/p/C.../",
    "likesCount": 340,
    "commentsCount": 12,
    "timestamp": "2024-11-02T10:15:00.000Z",
    "ownerUsername": "someaccount"
  }
]
```

> Live-verified: a synchronous run of `apify/instagram-hashtag-scraper` returned real post items (HTTP `201`).

## Output

The scraped items directly — no polling, no separate dataset fetch. Report: *"Scraped 5 posts for #webscraping with `apify/instagram-hashtag-scraper`."*

## Edge cases

- **`400` validation** → your `input` doesn't match the schema. `apify_get_actor`, fix it, retry.
- **`408` / sync timeout** → the run exceeded ~300 s. Switch to the [async recipe](async-run-and-poll.md), or lower `resultsLimit`.
- **Empty array** → the target had no matching data, or the input was off. Verify the input.
- **`404`** → wrong `actorId`; use `username/actor-name`.

## Production notes

- **Always cap** `maxItems` and the Actor's own limit field — runs cost money.
- **Test small first** (`resultsLimit: 3`), confirm the shape, then scale.
- Keep `APIFY_TIMEOUT_MS` at or above your expected sync duration.

See [reference/parameters.md](../reference/parameters.md) and [fetch-results.md](fetch-results.md).
