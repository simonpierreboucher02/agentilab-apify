# Example — Fetch Dataset Items

Read scraped results from a dataset with `apify_get_dataset_items` — paginate large datasets, shrink payloads with `fields`, and clean empties. The key lesson: scraped data lives in a **dataset**; use the run's `defaultDatasetId` and page through it.

---

## Goal

Fetch all items a completed run wrote, keeping only the fields you need.

## Prerequisite

A `datasetId` — usually the `defaultDatasetId` from `apify_get_run` (async) or `apify_list_runs`. `APIFY_API_KEY` set.

---

## Step 1 — find the dataset id

From a run object (`apify_start_actor` / `apify_get_run` / `apify_list_runs`), read `data.defaultDatasetId`:

```json
{ "name": "apify_get_run", "arguments": { "runId": "HG7ML7M8z78Ye7M5p" } }
```

```json
{ "data": { "status": "SUCCEEDED", "defaultDatasetId": "9RnzGwd5sR67Bqmany" } }
```

## Step 2 — fetch a page of items

```json
{
  "name": "apify_get_dataset_items",
  "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "offset": 0, "limit": 100, "clean": true }
}
```

**Output (array of items, shape set by the Actor):**

```json
[
  { "url": "https://www.instagram.com/p/C.../", "caption": "Learning web scraping today!", "likesCount": 340, "commentsCount": 12 },
  { "url": "https://www.instagram.com/p/D.../", "caption": "Another post", "likesCount": 88, "commentsCount": 3 }
]
```

> Live-verified: `apify_get_dataset_items` returns the items a completed run wrote.

## Step 3 — keep only the fields you need

```json
{
  "name": "apify_get_dataset_items",
  "arguments": {
    "datasetId": "9RnzGwd5sR67Bqmany",
    "fields": "url,caption,likesCount",
    "clean": true,
    "limit": 100
  }
}
```

`fields` (comma-separated) trims each item to those keys, shrinking the payload — useful for large datasets and tight token budgets.

---

## Pagination — read the whole dataset

```json
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "offset": 0,   "limit": 100 } }
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "offset": 100, "limit": 100 } }
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "offset": 200, "limit": 100 } }
```

Keep increasing `offset` by `limit` until a page returns **fewer than `limit`** items — that's the end.

---

## cURL version

```bash
# default JSON, cleaned, first 100
curl -s "https://api.apify.com/v2/datasets/9RnzGwd5sR67Bqmany/items?limit=100&clean=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# only specific fields
curl -s "https://api.apify.com/v2/datasets/9RnzGwd5sR67Bqmany/items?fields=url,caption,likesCount&clean=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# CSV export
curl -s "https://api.apify.com/v2/datasets/9RnzGwd5sR67Bqmany/items?format=csv&fields=url,likesCount" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

---

## Python — page through everything

```python
import os, requests

TOKEN = os.environ["APIFY_API_KEY"]
BASE = "https://api.apify.com/v2"
H = {"Authorization": f"Bearer {TOKEN}"}
dataset_id = "9RnzGwd5sR67Bqmany"

items, offset = [], 0
while True:
    page = requests.get(
        f"{BASE}/datasets/{dataset_id}/items",
        headers=H,
        params={"offset": offset, "limit": 100, "clean": "true", "fields": "url,caption,likesCount"},
    ).json()
    items.extend(page)
    if len(page) < 100:
        break
    offset += 100

print(f"Fetched {len(items)} items")
```

---

## Parameters quick reference

| Param | Effect |
|-------|--------|
| `offset` | Items to skip (pagination) |
| `limit` | Items per page (default `100`) |
| `fields` | Comma-separated keys to keep (shrinks payload) |
| `clean` | Drop empty items / hidden fields |
| `format` | `json` (default), `csv`, `xml`, ... |

---

## Tips

- **Use `defaultDatasetId`** from the run — don't guess dataset ids.
- **Page big datasets** — loop `offset` + `limit` until a short page.
- **Trim with `fields`** to keep responses small.
- **Empty array** = run produced no items, wrong dataset, or you paged past the end. Check `apify_get_run` status.

See [Tools Reference](../docs/03-tools-reference.md) and the [async run example](async-run-example.md).
