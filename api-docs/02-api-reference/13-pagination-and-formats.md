# Pagination & Output Formats

> Two pagination styles (`offset`/`limit` vs `exclusiveStartKey`), the `{data:{items}}` vs raw-array distinction, and all dataset output formats.

## Two pagination styles

### 1. Offset / limit (most list endpoints)

`/acts`, `/actor-runs`, `/datasets`, `/store`, `/actor-tasks`, etc. wrap results in `{ "data": { "items": [...], "total": N, "offset": O, "limit": L, "count": C } }`.

```bash
curl "https://api.apify.com/v2/actor-runs?offset=50&limit=25&desc=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

Loop until you've seen `total` items:

```bash
OFFSET=0; LIMIT=100
while :; do
  RESP=$(curl -s "https://api.apify.com/v2/actor-runs?offset=$OFFSET&limit=$LIMIT" -H "Authorization: Bearer $APIFY_API_KEY")
  TOTAL=$(echo "$RESP" | jq .data.total); COUNT=$(echo "$RESP" | jq .data.count)
  echo "got $COUNT (offset $OFFSET of $TOTAL)"
  OFFSET=$((OFFSET+LIMIT)); [ "$OFFSET" -ge "$TOTAL" ] && break
done
```

### 2. Cursor (`exclusiveStartKey`) — key-value store keys

`GET /key-value-stores/{id}/keys` returns `{ "data": { "items": [...], "isTruncated": bool, "nextExclusiveStartKey": "..." } }`. Pass `nextExclusiveStartKey` as `exclusiveStartKey` to get the next page.

```bash
curl "https://api.apify.com/v2/key-value-stores/STORE/keys?exclusiveStartKey=LASTKEY&limit=1000" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

### 3. Dataset items — raw array + headers

`GET /datasets/{id}/items` returns a **raw array** and puts paging info in headers:

| Header | Meaning |
|--------|---------|
| `X-Apify-Pagination-Total` | Total items in the dataset |
| `X-Apify-Pagination-Offset` | Offset used |
| `X-Apify-Pagination-Limit` | Limit used |
| `X-Apify-Pagination-Count` | Items in this response |

```bash
curl -sD - "https://api.apify.com/v2/datasets/DS/items?limit=100&offset=0" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o /dev/null | grep -i x-apify-pagination
```

## Output formats (dataset items)

Set `?format=` on `GET /datasets/{id}/items` or `POST .../run-sync-get-dataset-items`:

| Format | Content-Type | Notes |
|--------|-------------|-------|
| `json` (default) | `application/json` | Array of objects |
| `jsonl` | `application/jsonl` | One JSON object per line (streaming-friendly) |
| `csv` | `text/csv` | Tabular; ≤ 2,000 columns |
| `xlsx` | spreadsheet | Excel; ≤ 2,000 columns |
| `xml` | `application/xml` | `xmlRoot`/`xmlRow` configurable |
| `html` | `text/html` | HTML table; ≤ 2,000 columns |
| `rss` | `application/rss+xml` | Feed |

```bash
# JSONL for streaming ingestion
curl "https://api.apify.com/v2/datasets/DS/items?format=jsonl&clean=1" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Excel download with BOM (opens cleanly in Excel)
curl "https://api.apify.com/v2/datasets/DS/items?format=xlsx&attachment=1&bom=1" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o data.xlsx
```

## Shaping fields

| Param | Effect |
|-------|--------|
| `fields=a,b` | Keep only these fields |
| `omit=c,d` | Drop these fields |
| `clean=1` | Drop empty items + hidden (`#`) fields |
| `unwind=items` | Expand a nested array field into one row each |
| `flatten=author` | Flatten nested object to dotted keys (`author.name`) |

```bash
curl "https://api.apify.com/v2/datasets/DS/items?fields=url,title&format=csv&skipHeaderRow=0" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> **Note:** `fields` is the cheapest way to shrink large responses — request only what you need, especially for JSON over the wire.

Continue to [Errors & rate limits](14-errors-and-rate-limits.md).
