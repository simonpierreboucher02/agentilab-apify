# Store Search

> `GET /store` — search and filter the public Apify Store of 5,000+ Actors.

## Endpoint

```
GET /store
```

Returns public Actors. No body. Standard `{ "data": { "items": [...] } }` envelope.

## Query parameters

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `search` | string | — | Free-text across title, name, description, username, README |
| `category` | string | — | Filter by category (e.g. `ECOMMERCE`, `SOCIAL_MEDIA`, `SEARCH_ENGINES`) |
| `username` | string | — | Only Actors by this developer |
| `pricingModel` | string | — | `FREE`, `FLAT_PRICE_PER_MONTH`, `PRICE_PER_DATASET_ITEM`, `PAY_PER_EVENT` |
| `sortBy` | string | `relevance` | `relevance`, `popularity`, `newest`, `lastUpdate` |
| `limit` | int | 1000 | Max items (max 1000) |
| `offset` | int | 0 | Items to skip |

## Example

```bash
curl "https://api.apify.com/v2/store?search=instagram&sortBy=popularity&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "total": 2422,
    "count": 5,
    "offset": 0,
    "limit": 5,
    "items": [
      {
        "id": "shu8hvrXbJbY3Eb9W",
        "name": "instagram-scraper",
        "username": "apify",
        "title": "Instagram Scraper",
        "description": "Scrape posts, profiles, hashtags...",
        "categories": ["SOCIAL_MEDIA"],
        "stats": { "totalRuns": 1234567, "totalUsers": 45678 },
        "actorReviewRating": 4.6,
        "currentPricingInfo": { "pricingModel": "PRICE_PER_DATASET_ITEM" },
        "url": "https://apify.com/apify/instagram-scraper"
      }
    ]
  }
}
```

## Item fields

| Field | Meaning |
|-------|---------|
| `id` | 17-char Actor id |
| `name`, `username` | Run path = `username~name` |
| `title`, `description` | Human metadata |
| `categories` | Category tags |
| `stats.totalRuns`, `stats.totalUsers` | Popularity signals |
| `actorReviewRating` | 0–5 rating |
| `currentPricingInfo.pricingModel` | Cost model |
| `url` | Public listing |

## Common recipes

```bash
# Most popular Google Maps scrapers
curl "https://api.apify.com/v2/store?search=google%20maps&sortBy=popularity&limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Free Actors only, e-commerce category
curl "https://api.apify.com/v2/store?category=ECOMMERCE&pricingModel=FREE&limit=20" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Recently updated (likely to track site changes)
curl "https://api.apify.com/v2/store?search=amazon&sortBy=lastUpdate&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Python / JS

```python
page = client.store().list(search="instagram", limit=5)
for actor in page.items:
    print(actor["username"], actor["name"], actor["stats"]["totalRuns"])
```

```javascript
const { items } = await client.store().list({ search: 'instagram', limit: 5 });
items.forEach(a => console.log(a.username, a.name, a.stats.totalRuns));
```

> **Note:** Use `stats.totalRuns` and `actorReviewRating` to pick reliable Actors when several scrape the same site. See [The Apify Store](../00-overview/05-the-apify-store.md).

Continue to [Actors](02-actors.md).
