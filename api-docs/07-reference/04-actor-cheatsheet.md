# Actor Cheatsheet

> A dense, copy-ready reference of common Actors, their tilde ids, and minimal inputs. Confirm schemas via `GET /acts/{actorId}`.

## Run-path quick reference

| UI form (slash) | API form (tilde) |
|-----------------|------------------|
| `apify/instagram-hashtag-scraper` | `apify~instagram-hashtag-scraper` |
| `compass/crawler-google-places` | `compass~crawler-google-places` |
| `junglee/amazon-crawler` | `junglee~amazon-crawler` |

## Social

```jsonc
// apify~instagram-hashtag-scraper
{ "hashtags": ["puppies"], "resultsLimit": 20 }

// apify~instagram-scraper  (profile/posts)
{ "directUrls": ["https://www.instagram.com/apify/"], "resultsType": "posts", "resultsLimit": 20 }

// apify~tiktok-scraper
{ "profiles": ["apify"], "resultsPerPage": 20 }

// apify~twitter-scraper  (X)
{ "searchTerms": ["web scraping"], "maxItems": 20 }
```

## Maps & local

```jsonc
// compass~crawler-google-places
{ "searchStringsArray": ["coffee in Berlin"], "maxCrawledPlacesPerSearch": 20, "language": "en" }

// compass~google-maps-reviews-scraper
{ "startUrls": [{ "url": "https://www.google.com/maps/place/..." }], "maxReviews": 50 }
```

## Search

```jsonc
// apify~google-search-scraper
{ "queries": "web scraping", "maxPagesPerQuery": 1, "resultsPerPage": 10 }
```

## E-commerce

```jsonc
// junglee~amazon-crawler
{ "categoryOrProductUrls": [{ "url": "https://www.amazon.com/s?k=laptop" }], "maxItems": 20 }
```

## Generic crawling / RAG

```jsonc
// apify~website-content-crawler   (clean Markdown — best for RAG)
{ "startUrls": [{ "url": "https://docs.apify.com" }], "maxCrawlPages": 30 }

// apify~web-scraper   (custom JS page function)
{ "startUrls": [{ "url": "https://example.com" }],
  "pageFunction": "async ({ request }) => ({ url: request.url, title: document.title })" }

// apify~cheerio-scraper   (fast static HTML)
{ "startUrls": [{ "url": "https://example.com" }] }

// apify~rag-web-browser   (search + read for agents)
{ "query": "what is apify", "maxResults": 3 }
```

## Run any of them (templates)

```bash
# Sync (short) — items back
curl -X POST "https://api.apify.com/v2/acts/<TILDE_ID>/run-sync-get-dataset-items?maxItems=20" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '<INPUT_JSON>'

# Async (long) — run object back
curl -X POST "https://api.apify.com/v2/acts/<TILDE_ID>/runs?timeout=600&memory=2048&maxItems=200" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '<INPUT_JSON>'
```

```python
run = client.actor("<slash/id>").call(run_input=<dict>, max_items=200, timeout_secs=600)
items = client.dataset(run["defaultDatasetId"]).list_items(clean=True).items
```

## Find more

```bash
curl "https://api.apify.com/v2/store?search=<TOPIC>&sortBy=popularity&limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '.data.items[] | {id: (.username + "/" + .name), runs: .stats.totalRuns, rating: .actorReviewRating}'
```

## Run param cheatsheet

| Param | Meaning |
|-------|---------|
| `timeout` | Max run seconds |
| `memory` | MB (power of 2, ≥128) |
| `build` | Build tag/number (default `latest`) |
| `maxItems` | Cap billable items (pay-per-result) |
| `maxTotalChargeUsd` | Hard $ ceiling |
| `waitForFinish` | Block up to 60s on async run |
| `format` | json/jsonl/csv/xlsx/xml/html/rss (on item endpoints) |
| `fields` / `omit` / `clean` | Shape the output |

Continue to [Links & resources](05-links-and-resources.md).
