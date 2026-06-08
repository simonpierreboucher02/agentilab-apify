# Web Scraping for RAG

> Turn live websites into clean, chunkable documents for embeddings — using `apify/website-content-crawler` and the dataset API.

## The pipeline

```
website → website-content-crawler → dataset rows (clean Markdown) → chunk → embed → vector DB
```

`apify/website-content-crawler` is purpose-built for this: it crawls a site, strips nav/ads/boilerplate, and emits clean **Markdown** text per page — ideal input for embeddings.

## 1. Crawl a site to clean text

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~website-content-crawler/run-sync-get-dataset-items?fields=url,title,text" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
        "startUrls": [{ "url": "https://docs.apify.com" }],
        "maxCrawlPages": 30,
        "crawlerType": "playwright:adaptive"
      }'
```

Each row looks like:

```json
{ "url": "https://docs.apify.com/...", "title": "Datasets", "text": "# Datasets\n\nA dataset is..." }
```

## 2. Chunk + embed (Python)

```python
import os
from apify_client import ApifyClient

client = ApifyClient(token=os.environ["APIFY_API_KEY"])

run = client.actor("apify/website-content-crawler").call(
    run_input={"startUrls": [{"url": "https://docs.apify.com"}], "maxCrawlPages": 30},
    timeout_secs=600,
)

docs = []
for page in client.dataset(run["defaultDatasetId"]).iterate_items(fields="url,title,text", clean=True):
    text = page.get("text") or ""
    # naive fixed-size chunking; use a real splitter in production
    for i in range(0, len(text), 1000):
        docs.append({
            "id": f'{page["url"]}#{i}',
            "url": page["url"],
            "title": page.get("title"),
            "content": text[i:i + 1000],
        })

print(len(docs), "chunks ready for embedding")
# embed `docs` and upsert into your vector store (Pinecone, pgvector, etc.)
```

## 3. Keep it fresh with a schedule

Re-crawl nightly so your RAG index doesn't go stale:

```bash
curl -X POST "https://api.apify.com/v2/schedules" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "name": "nightly-docs-crawl",
        "cronExpression": "0 3 * * *",
        "actions": [{ "type": "RUN_ACTOR", "actorId": "apify~website-content-crawler",
          "runInput": { "body": "{\"startUrls\":[{\"url\":\"https://docs.apify.com\"}],\"maxCrawlPages\":30}",
                        "contentType": "application/json" } }]
      }'
```

Then have your indexer read `runs/last/dataset/items?status=SUCCEEDED`, or attach a [webhook](../02-api-reference/10-webhooks.md) to trigger re-embedding.

## Actors useful for RAG

| Actor | Produces |
|-------|----------|
| `apify/website-content-crawler` | Clean Markdown per page (best default) |
| `apify/cheerio-scraper` | Fast HTML scraping with a custom page function |
| `apify/google-search-scraper` | SERP results to seed crawls |
| `apify/rag-web-browser` | A single-call "search + read top results" Actor for agents |

> **Tip:** `apify/rag-web-browser` is designed exactly for agent RAG: give it a query, it searches and returns the cleaned content of top results in one run — perfect behind a sync tool call.

## Quality tips

- Request only `url,title,text` with `fields=` to keep rows small.
- Set `clean=1` to drop empty rows.
- Bound crawls with `maxCrawlPages` / `maxCrawlDepth` for cost and freshness.
- Store `url` with each chunk so you can cite sources back to the user.

Continue to [Popular Actors](03-popular-actors.md).
