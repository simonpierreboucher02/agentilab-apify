# Core Use Cases

> The four jobs people hire the Apify API for: **scraping** structured data, **crawling** whole sites, **automating** browser workflows, and feeding **AI/RAG** systems with fresh web data.

## 1. Web scraping (structured extraction)

Pull structured records from a specific source using a purpose-built Actor.

| You want | Actor (example) | Output rows |
|----------|-----------------|-------------|
| Instagram posts by hashtag | `apify/instagram-hashtag-scraper` | post id, caption, likes, url |
| Google Maps places | `compass/crawler-google-places` | name, address, rating, phone |
| Google search results | `apify/google-search-scraper` | title, url, snippet, position |
| Amazon products | `junglee/amazon-crawler` | title, price, rating, ASIN |
| Generic web pages | `apify/web-scraper` | whatever your page function returns |

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~google-search-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "queries": "web scraping", "maxPagesPerQuery": 1 }'
```

## 2. Crawling (whole-site traversal)

Crawlers follow links across a site, enqueueing URLs into the run's **request queue** and emitting one dataset row per page. Use `apify/web-scraper`, `apify/cheerio-scraper`, or `apify/website-content-crawler`. Inputs typically include `startUrls`, `maxCrawlDepth`/`maxCrawlPages`, and link-selection patterns.

```json
{
  "startUrls": [{ "url": "https://example.com" }],
  "maxCrawlPages": 50,
  "maxCrawlDepth": 2
}
```

## 3. Automation (browser workflows)

Actors can drive a headless browser to log in, fill forms, click, take screenshots, and produce PDFs. Outputs land in the key-value store (binary files) or dataset (structured results). Common Actors: `apify/puppeteer-scraper`, `apify/playwright-scraper`.

## 4. AI / RAG data ingestion

Apify is widely used to feed LLM pipelines:

- **`apify/website-content-crawler`** converts a site into clean Markdown chunks — ideal for embeddings.
- Scrape forums, docs, reviews, or news, then store as documents in a vector DB.
- Use the **synchronous** endpoint inside an agent tool so a single call returns ready-to-embed rows.

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~website-content-crawler/run-sync-get-dataset-items?fields=url,text" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "startUrls": [{ "url": "https://docs.apify.com" }], "maxCrawlPages": 20 }'
```

See [Web scraping for RAG](../04-agent-integrations/02-web-scraping-for-rag.md).

## Sync vs async — which call shape?

| Job length | Use | Why |
|------------|-----|-----|
| Seconds to ~5 min | `POST /acts/{id}/run-sync-get-dataset-items` | One call, rows returned directly (300s hard cap) |
| Minutes to hours | `POST /acts/{id}/runs` + poll/webhook | No idle connection to hold open |
| Recurring | **Schedule** an Actor or task | Cron-style, hands-off |

> **Note:** The synchronous endpoint is the simplest to integrate but caps at **300 seconds**. Anything longer must run asynchronously. See [Run an Actor](../02-api-reference/03-run-an-actor.md) and [Run sync](../02-api-reference/04-run-sync.md).

Continue to [API design & auth](03-api-design-and-auth.md).
