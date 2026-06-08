# Datasets

> Where scraped rows live. `GET /datasets`, `GET /datasets/{datasetId}`, and the workhorse `GET /datasets/{datasetId}/items` (returns a **raw array**, supports many formats & filters).

## List datasets

```
GET /datasets
```

| Param | Default | Description |
|-------|---------|-------------|
| `limit` / `offset` | 1000 / 0 | Pagination |
| `desc` | `false` | Newest first |
| `unnamed` | `false` | Include unnamed (run-default) datasets |

```bash
curl "https://api.apify.com/v2/datasets?limit=5&desc=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Get dataset metadata

```
GET /datasets/{datasetId}
```

```json
{
  "data": {
    "id": "9RnzPm2g6yabc123",
    "name": null,
    "itemCount": 512,
    "cleanItemCount": 510,
    "createdAt": "2026-05-31T10:00:00.000Z",
    "actId": "reGe1ST3OBgYZSsZJ",
    "actRunId": "HG7ML7M8z78YcAPEB"
  }
}
```

| Field | Meaning |
|-------|---------|
| `itemCount` | Total items |
| `cleanItemCount` | Items after removing empty/hidden |
| `actRunId` | The run that produced it |

## Get dataset items (the important one)

```
GET /datasets/{datasetId}/items
```

> **Returns a raw JSON array** (no `data` wrapper) at HTTP `200`. Pagination metadata is in response headers: `X-Apify-Pagination-Total`, `-Offset`, `-Limit`, `-Count`.

```bash
curl "https://api.apify.com/v2/datasets/9RnzPm2g6yabc123/items?limit=2&clean=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
[
  { "url": "https://www.instagram.com/p/A...", "likesCount": 1820 },
  { "url": "https://www.instagram.com/p/B...", "likesCount": 932 }
]
```

### Query parameters

| Param | Type | Description |
|-------|------|-------------|
| `offset` / `limit` | int | Pagination window |
| `clean` | bool | Skip empty items + hidden (`#`) fields |
| `fields` | string | Comma-separated allowlist of fields |
| `omit` | string | Comma-separated fields to drop |
| `unwind` | string | Expand a nested array field into multiple rows |
| `flatten` | string | Flatten nested objects to dotted keys |
| `desc` | bool | Reverse order |
| `skipEmpty` | bool | Drop empty items |
| `skipHidden` | bool | Drop `#`-prefixed fields |
| `format` | string | `json`(default), `jsonl`, `csv`, `xlsx`, `xml`, `html`, `rss` |
| `attachment` | bool | Send `Content-Disposition: attachment` (download) |
| `bom` | bool | Add a byte-order mark (Excel CSV) |
| `delimiter` | string | CSV delimiter (default `,`) |
| `skipHeaderRow` | bool | CSV: omit the header |
| `xmlRoot` / `xmlRow` | string | XML element names |
| `view` | string | Named dataset view (transform) |

> **Note:** Table formats (`csv`, `xlsx`, `html`) cap at **2,000 columns**. `json`, `jsonl`, `xml`, `rss` have no column limit.

### Common filters

```bash
# Only two fields, as CSV, download
curl "https://api.apify.com/v2/datasets/DS/items?fields=url,likesCount&format=csv&attachment=1" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o out.csv

# Newest 50, clean
curl "https://api.apify.com/v2/datasets/DS/items?clean=1&desc=1&limit=50" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Flatten nested objects
curl "https://api.apify.com/v2/datasets/DS/items?flatten=author" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Paging through everything

Use `offset`/`limit` and stop when a page is shorter than `limit` (or when `offset` ≥ `X-Apify-Pagination-Total`):

```bash
OFFSET=0; LIMIT=1000
while :; do
  N=$(curl -s "https://api.apify.com/v2/datasets/DS/items?offset=$OFFSET&limit=$LIMIT" \
        -H "Authorization: Bearer $APIFY_API_KEY" | jq 'length')
  echo "got $N at offset $OFFSET"
  [ "$N" -lt "$LIMIT" ] && break
  OFFSET=$((OFFSET+LIMIT))
done
```

See [Pagination & formats](13-pagination-and-formats.md).

## Push / clear (when you own the dataset)

| Endpoint | Effect |
|----------|--------|
| `POST /datasets/{datasetId}/items` | Append items (JSON array body) |
| `DELETE /datasets/{datasetId}` | Delete the dataset |
| `PUT /datasets/{datasetId}` | Rename / update metadata |

```bash
curl -X POST "https://api.apify.com/v2/datasets/DS/items" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '[{"a":1},{"a":2}]'
```

## Python / JS

```python
# Iterate lazily (handles paging for you)
for item in client.dataset("9RnzPm2g6yabc123").iterate_items(clean=True):
    print(item.get("url"))

# Or one page
res = client.dataset("9RnzPm2g6yabc123").list_items(limit=100, fields="url,likesCount")
print(res.total, len(res.items))
```

```javascript
const { items, total } = await client.dataset('9RnzPm2g6yabc123')
  .listItems({ limit: 100, fields: ['url', 'likesCount'], clean: true });
console.log(total, items.length);
```

Continue to [Key-value stores](07-key-value-stores.md).
