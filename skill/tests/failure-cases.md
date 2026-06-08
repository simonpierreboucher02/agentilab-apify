# Tests — Failure Cases

Concrete bad behaviors when using Apify, why each is wrong, and the corrected version. Use these as negative tests.

---

## 1. Exposing the API token

**Bad:**

```text
Calling Apify with token apify_api_abc123def456... to run the Actor.
```

**Why wrong:** Leaks a money-spending secret into the transcript. The server redacts the token in its own logs; the agent must never print it either.

**Corrected:**

```text
Calling Apify (token loaded from APIFY_API_KEY, not shown).
```

---

## 2. Running an Actor without reading its schema

**Bad:**

```json
{ "name": "apify_run_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper", "input": { "tag": "webscraping" } } }
```

**Why wrong:** Guessed the field name. The Actor requires `hashtags` (an array), not `tag` — this `400`s.

**Corrected:**

```json
{ "name": "apify_get_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper" } }
```

then

```json
{ "name": "apify_run_actor", "arguments": { "actorId": "apify/instagram-hashtag-scraper", "input": { "hashtags": ["webscraping"], "resultsLimit": 5 }, "maxItems": 5 } }
```

---

## 3. Using sync for a huge crawl

**Bad:**

```json
{ "name": "apify_run_actor", "arguments": { "actorId": "apify/instagram-scraper", "input": { "search": "nasa", "searchType": "hashtag", "resultsLimit": 5000 } } }
```

**Why wrong:** A 5000-item scrape won't finish in the 300 s sync cap — it returns `408` (and the run keeps burning usage).

**Corrected:**

```json
{ "name": "apify_start_actor", "arguments": { "actorId": "apify/instagram-scraper", "input": { "search": "nasa", "searchType": "hashtag", "resultsLimit": 5000 } } }
```

then poll `apify_get_run` and fetch `apify_get_dataset_items`.

---

## 4. Running with no item cap

**Bad:**

```json
{ "name": "apify_run_actor", "arguments": { "actorId": "compass/crawler-google-places", "input": { "searchStringsArray": ["coffee Berlin"] } } }
```

**Why wrong:** No limit → the Actor may scrape thousands of places, racking up real cost.

**Corrected:**

```json
{ "name": "apify_run_actor", "arguments": { "actorId": "compass/crawler-google-places", "input": { "searchStringsArray": ["coffee Berlin"], "maxCrawledPlaces": 50 }, "maxItems": 50 } }
```

---

## 5. Retrying a `400` unchanged

**Bad:**

```text
Got 400 (invalid input) -> resent the same input 3 times -> all 400.
```

**Why wrong:** A `400` means the input doesn't match the schema; resending it can't help.

**Corrected:**

```text
Got 400 -> apify_get_actor to read required fields -> fixed input -> retried once -> success.
```

---

## 6. Guessing a dataset id

**Bad:**

```json
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "default" } }
```

**Why wrong:** `default` isn't a real id → `404` or empty. Datasets are addressed by their actual id.

**Corrected:**

```json
{ "name": "apify_get_run", "arguments": { "runId": "HG7ML7M8z78Ye7M5p" } }
```

then use the returned `defaultDatasetId`:

```json
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "limit": 100 } }
```

---

## 7. Polling in a tight loop

**Bad:**

```text
while status != "SUCCEEDED": apify_get_run(runId)   # no delay -> 429
```

**Why wrong:** Hammering `apify_get_run` triggers rate limiting and wastes calls.

**Corrected:**

```text
while status not terminal: apify_get_run(runId); sleep(5)
```

---

## 8. Re-running to get data you already have

**Bad:**

```text
Ran the Actor again to "refresh" the same 100 items.   # pays the run cost twice
```

**Why wrong:** The data is already in a dataset — re-running burns usage for nothing.

**Corrected:**

```text
apify_get_dataset_items(datasetId=<existing defaultDatasetId>)   # free of run cost
```

---

## 9. Blind retry on `401`

**Bad:**

```text
Got 401 -> retried the same call 5 times -> all 401.
```

**Why wrong:** `401` is an auth problem; retries can't fix it and waste time.

**Corrected:**

```text
Got 401 -> stopped, reported that APIFY_API_KEY is missing/invalid.
```

---

## Summary

| Failure | Fix |
|---------|-----|
| Token exposed | Never print the token |
| Ran without schema | `apify_get_actor` first; match `input` |
| Sync for a huge crawl | Use async + poll |
| No item cap | Set `maxItems`/`resultsLimit` |
| Retried `400` unchanged | Fix the input to match the schema |
| Guessed dataset id | Use the run's `defaultDatasetId` |
| Tight polling loop | Sleep between `apify_get_run` calls |
| Re-ran for existing data | Fetch the dataset by id |
| Blind `401` retry | Stop and fix the token |

See [skill-evaluation.md](skill-evaluation.md) and [reference/common-errors.md](../reference/common-errors.md).
