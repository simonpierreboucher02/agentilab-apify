# What is Apify?

> Apify is a serverless cloud platform for web scraping and automation, built around reusable programs called **Actors** that you find in the **Store**, **run** with a JSON input, and read results from.

## The platform in plain terms

Apify is the largest marketplace of ready-made web-scraping and automation tools. Instead of writing and hosting your own crawler, you pick an **Actor** that already scrapes the site you care about (Instagram, Google Maps, Amazon, a generic website…), pass it a small JSON input describing what to extract, and Apify runs it in the cloud and hands you back structured data.

You interact with the platform three ways:

1. **Apify Console** — the web UI at [console.apify.com](https://console.apify.com).
2. **The REST API** — `https://api.apify.com/v2`, the subject of this documentation.
3. **The `apify-client` SDKs** — thin wrappers over the REST API for Python and JavaScript/TypeScript.

## Actors: the core unit

An **Actor** is a serverless cloud program. It:

- Takes a JSON **input** (validated against the Actor's input schema).
- Runs in a Docker container on Apify's infrastructure.
- Writes rows to a **dataset** and records/files to a **key-value store**.
- Reports a **status** as it runs (`READY` → `RUNNING` → `SUCCEEDED`/`FAILED`/…).

Actors are identified two ways:

| Form | Example | Where used |
|------|---------|------------|
| `username/actor-name` | `apify/instagram-scraper` | Console UI, Store URLs |
| `username~actor-name` | `apify~instagram-scraper` | **API paths** (slash → tilde) |
| 17-char id | `nH2AHrwxeTRJoN5HX` | Anywhere |

> **Warning:** In API URLs you must use the **tilde** form (`apify~instagram-scraper`). A literal slash would break the path. The bare 17-character id always works too.

## The Apify Store

The [Apify Store](https://apify.com/store) is a public catalog of **5,000+ Actors** published by Apify and independent developers. You can browse it in the Console or query it via the API:

```bash
curl "https://api.apify.com/v2/store?search=instagram&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

A search for `instagram` returns thousands of results. Each Store entry carries usage stats (`totalRuns`, `totalUsers`), a rating, and pricing info — useful signals when choosing between competing Actors. See [The Apify Store](05-the-apify-store.md).

## A run produces three storages

Every Actor run automatically creates (even if empty):

| Storage | Holds | Default id field |
|---------|-------|------------------|
| **Dataset** | Append-only tabular rows — the scraped items | `defaultDatasetId` |
| **Key-value store** | Unstructured records & files — `INPUT`, `OUTPUT`, screenshots, etc. | `defaultKeyValueStoreId` |
| **Request queue** | URLs still to crawl (for crawlers) | `defaultRequestQueueId` |

## Why use the API?

- **Automate** scraping on a schedule or from your own backend.
- **Integrate** scraped data into pipelines, databases, dashboards, or AI/RAG systems.
- **Run synchronously** for short jobs and get rows in a single HTTP call.
- **Run asynchronously** for long jobs, then get notified via **webhooks**.

## What this documentation covers

- The full HTTP API surface: Store, Actors, runs, datasets, KV stores, queues, tasks, webhooks, schedules, builds.
- Auth, pagination, formats, errors, and rate limits.
- Both `apify-client` SDKs and raw `fetch`/`requests`/cURL.
- Agent and RAG integration patterns, including MCP servers.

Continue to [Core use cases](02-core-use-cases.md).
