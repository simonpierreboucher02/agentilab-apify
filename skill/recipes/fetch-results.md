# Recipe — Fetch Results

## Goal

Read scraped results from a dataset, paging through large ones and trimming the payload.

## When

After an async run succeeds, or to re-read results you already produced — without re-running the Actor.

## Inputs

| Input | Example |
|-------|---------|
| `datasetId` | The run's `defaultDatasetId` |
| `limit` | Items per page (default `100`) |
| `offset` | Pagination offset |
| `fields` | Comma-separated keys to keep |
| `clean` | Drop empty items |

## Steps

1. Get the `datasetId` from the run (`apify_get_run` / `apify_start_actor` / `apify_list_runs` → `defaultDatasetId`).
2. Call `apify_get_dataset_items` with `limit` (and `offset` for paging).
3. Use `fields` to keep only needed keys; `clean: true` to drop empties.
4. Loop `offset += limit` until a page returns fewer than `limit` items.

## Example

```json
{
  "name": "apify_get_dataset_items",
  "arguments": {
    "datasetId": "9RnzGwd5sR67Bqmany",
    "offset": 0,
    "limit": 100,
    "fields": "url,caption,likesCount",
    "clean": true
  }
}
```

**Output:**

```json
[
  { "url": "https://www.instagram.com/p/C.../", "caption": "Learning web scraping today!", "likesCount": 340 },
  { "url": "https://www.instagram.com/p/D.../", "caption": "Another post", "likesCount": 88 }
]
```

> Live-verified: `apify_get_dataset_items` returns the items a completed run wrote.

## Paging through everything

```python
items, offset = [], 0
while True:
    page = apify_get_dataset_items(datasetId=dataset_id, offset=offset, limit=100, clean=True)
    items.extend(page)
    if len(page) < 100:
        break
    offset += 100
```

## Output

The dataset items (optionally trimmed). Report the item count and dataset id.

## Edge cases

- **Empty array** → run produced nothing, wrong `datasetId`, or paged past the end. Check `apify_get_run` status.
- **Huge payload** → use `fields` to trim, smaller `limit`, or `format: "csv"`.
- **Lost the id** → recover it with `apify_list_runs` (`defaultDatasetId`).

## Production notes

- **Reuse, don't re-run.** Fetching an existing dataset is free of run cost.
- **Page everything** — large datasets exceed one page of 100.
- Use `defaultDatasetId`, never a guessed id.

See [reference/parameters.md](../reference/parameters.md) and [async-run-and-poll.md](async-run-and-poll.md).
