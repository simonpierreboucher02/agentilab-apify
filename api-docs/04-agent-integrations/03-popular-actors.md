# Popular Actors

> A field guide to the most-used Store Actors, with id, what they scrape, and a minimal input. Use the tilde form (`username~name`) in API paths.

> **Note:** Inputs below are minimal/illustrative. Always confirm the current input schema via `GET /acts/{actorId}` (`exampleRunInput`) or the Actor's Store listing — schemas evolve.

## Social media

| Actor (slash form) | Scrapes | Minimal input |
|--------------------|---------|---------------|
| `apify/instagram-scraper` | Profiles, posts, hashtags | `{ "directUrls": ["https://www.instagram.com/apify/"], "resultsType": "posts", "resultsLimit": 20 }` |
| `apify/instagram-hashtag-scraper` | Posts for a hashtag | `{ "hashtags": ["puppies"], "resultsLimit": 20 }` |
| `apify/tiktok-scraper` | TikTok videos/profiles | `{ "profiles": ["apify"], "resultsPerPage": 20 }` |
| `apify/twitter-scraper` (X) | Tweets/profiles | `{ "searchTerms": ["web scraping"], "maxItems": 20 }` |
| `apify/facebook-pages-scraper` | Facebook pages | `{ "startUrls": [{ "url": "https://www.facebook.com/apify" }] }` |

## Maps & local

| Actor | Scrapes | Minimal input |
|-------|---------|---------------|
| `compass/crawler-google-places` | Google Maps places | `{ "searchStringsArray": ["coffee in Berlin"], "maxCrawledPlacesPerSearch": 20 }` |
| `compass/google-maps-reviews-scraper` | Place reviews | `{ "startUrls": [{ "url": "https://www.google.com/maps/place/..." }] }` |

## Search engines

| Actor | Scrapes | Minimal input |
|-------|---------|---------------|
| `apify/google-search-scraper` | Google SERPs | `{ "queries": "web scraping", "maxPagesPerQuery": 1 }` |
| `apify/google-maps-scraper` | Maps search | `{ "searchStringsArray": ["restaurants NYC"] }` |

## E-commerce

| Actor | Scrapes | Minimal input |
|-------|---------|---------------|
| `junglee/amazon-crawler` | Amazon products | `{ "categoryOrProductUrls": [{ "url": "https://www.amazon.com/s?k=laptop" }], "maxItems": 20 }` |
| `dtrungtin/ebay-items-scraper` | eBay listings | `{ "startUrls": [{ "url": "https://www.ebay.com/sch/i.html?_nkw=laptop" }] }` |

## Generic crawling / RAG

| Actor | Scrapes | Minimal input |
|-------|---------|---------------|
| `apify/web-scraper` | Any site via a JS page function | `{ "startUrls": [{ "url": "https://example.com" }], "pageFunction": "async ({ request }) => ({ url: request.url })" }` |
| `apify/cheerio-scraper` | Fast static-HTML scraping | `{ "startUrls": [{ "url": "https://example.com" }] }` |
| `apify/website-content-crawler` | Clean Markdown for RAG | `{ "startUrls": [{ "url": "https://docs.apify.com" }], "maxCrawlPages": 20 }` |
| `apify/rag-web-browser` | Search + read for agents | `{ "query": "what is apify", "maxResults": 3 }` |

## Running any of them

```bash
# Sync (short jobs)
curl -X POST "https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items?maxItems=10" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "searchStringsArray": ["coffee in Berlin"], "maxCrawledPlacesPerSearch": 10 }'
```

```python
run = client.actor("apify/google-search-scraper").call(
    run_input={"queries": "web scraping", "maxPagesPerQuery": 1}
)
items = client.dataset(run["defaultDatasetId"]).list_items().items
```

## Picking the right one

When multiple Actors scrape the same site, query the Store and sort by popularity:

```bash
curl "https://api.apify.com/v2/store?search=amazon&sortBy=popularity&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '.data.items[] | {id: (.username + "/" + .name), runs: .stats.totalRuns, rating: .actorReviewRating}'
```

See the [Actor cheatsheet](../07-reference/04-actor-cheatsheet.md).

Continue to [MCP server integration](04-mcp-server-integration.md).
