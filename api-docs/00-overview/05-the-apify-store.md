# The Apify Store

> A public catalog of **5,000+ Actors** you can search, filter, and run via `GET /store` — the fastest way to find a scraper for any site.

## What the Store is

The [Apify Store](https://apify.com/store) lists public Actors published by Apify and thousands of independent developers. Each entry is runnable with your own token (subject to its pricing). Before building a scraper, search the Store — a suitable Actor almost always already exists.

## Searching the Store via API

```bash
curl "https://api.apify.com/v2/store?search=instagram&limit=5&sortBy=popularity" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

A live search for `instagram` returns **2,400+** Actors. Results come wrapped in the standard `{ "data": { "items": [...] } }` envelope.

### Query parameters

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Free-text across title, name, description, username, README |
| `category` | string | Filter by category (e.g. `ECOMMERCE`, `SOCIAL_MEDIA`) |
| `username` | string | Only Actors by this developer |
| `pricingModel` | string | `FREE`, `FLAT_PRICE_PER_MONTH`, `PRICE_PER_DATASET_ITEM`, `PAY_PER_EVENT` |
| `sortBy` | string | `relevance` (default), `popularity`, `newest`, `lastUpdate` |
| `limit` | int | Max items (default/max 1000) |
| `offset` | int | Items to skip |

## What's in a Store entry

| Field | Use it to… |
|-------|-----------|
| `id`, `name`, `username` | Build the run path `username~name` |
| `title`, `description` | Show the human name |
| `categories` | Group/filter |
| `stats.totalRuns`, `stats.totalUsers` | Judge popularity/reliability |
| `actorReviewRating` | Judge quality |
| `currentPricingInfo.pricingModel` | Understand cost model |
| `pictureUrl`, `url` | Link to the listing |

```json
{
  "data": {
    "total": 2422,
    "items": [
      {
        "id": "...",
        "name": "instagram-scraper",
        "username": "apify",
        "title": "Instagram Scraper",
        "stats": { "totalRuns": 1234567, "totalUsers": 45678 },
        "currentPricingInfo": { "pricingModel": "PRICE_PER_DATASET_ITEM" }
      }
    ]
  }
}
```

## Choosing between competing Actors

When several Actors scrape the same site, prefer ones with:

1. **High `totalRuns` / `totalUsers`** — battle-tested.
2. **High `actorReviewRating`** — fewer surprises.
3. **Recent `lastUpdate`** (via `sortBy=lastUpdate`) — keeps up with site changes.
4. **A pricing model you understand** — flat monthly vs per-result.

## Pricing models you'll see

| Model | You pay for |
|-------|-------------|
| `FREE` | Only the underlying compute units |
| `PRICE_PER_DATASET_ITEM` | Each result row (pay-per-result) + compute |
| `PAY_PER_EVENT` | Specific billable events the Actor charges |
| `FLAT_PRICE_PER_MONTH` | A monthly rental + compute |

See [Pricing & compute units](../01-getting-started/05-pricing-and-compute-units.md) and the [Store search reference](../02-api-reference/01-store-search.md).

## After you pick one

Inspect it with `GET /acts/{username~name}` to read its `defaultRunOptions` and input requirements, then run it:

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "directUrls": ["https://www.instagram.com/apify/"], "resultsType": "posts", "resultsLimit": 5 }'
```

Continue to [Create an account & token](../01-getting-started/01-create-account-and-token.md).
