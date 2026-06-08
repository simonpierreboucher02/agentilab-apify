# Recipe: Fetch Dataset Items

> Every way to read a dataset: pages, fields, formats, downloads, and full pagination — `GET /datasets/{datasetId}/items` (raw array).

## Get the dataset id

From a run object: `data.defaultDatasetId`. Or list datasets:

```bash
curl "https://api.apify.com/v2/datasets?desc=true&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" | jq '.data.items[] | {id, itemCount, actRunId}'
```

## Basic fetch

```bash
curl "https://api.apify.com/v2/datasets/DS/items?clean=1&limit=100" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

> Returns a **raw array** (no `data` wrapper). Totals are in headers (`X-Apify-Pagination-Total`).

## Only the fields you need

```bash
curl "https://api.apify.com/v2/datasets/DS/items?fields=url,title,likesCount&clean=1" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Download as CSV / XLSX

```bash
# CSV
curl "https://api.apify.com/v2/datasets/DS/items?format=csv&fields=url,title&attachment=1" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o out.csv

# Excel with BOM (clean column headers in Excel)
curl "https://api.apify.com/v2/datasets/DS/items?format=xlsx&attachment=1&bom=1" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o out.xlsx
```

## Stream as JSONL

```bash
curl "https://api.apify.com/v2/datasets/DS/items?format=jsonl&clean=1" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Paginate through everything (bash)

```bash
OFFSET=0; LIMIT=1000; OUT=all.jsonl; : > "$OUT"
while :; do
  PAGE=$(curl -s "https://api.apify.com/v2/datasets/DS/items?offset=$OFFSET&limit=$LIMIT&clean=1" \
    -H "Authorization: Bearer $APIFY_API_KEY")
  N=$(echo "$PAGE" | jq 'length')
  echo "$PAGE" | jq -c '.[]' >> "$OUT"
  echo "offset $OFFSET → $N items"
  [ "$N" -lt "$LIMIT" ] && break
  OFFSET=$((OFFSET+LIMIT))
done
wc -l "$OUT"
```

## Python — lazy iteration (handles paging)

```python
ds = client.dataset("DS")
for item in ds.iterate_items(fields="url,title", clean=True):
    print(item["url"])

# Or a single page with totals
res = ds.list_items(limit=100, offset=0, clean=True)
print("total:", res.total, "got:", len(res.items))
```

## JavaScript — page + total

```javascript
const ds = client.dataset('DS');
let offset = 0; const limit = 1000; const all = [];
while (true) {
  const { items, total } = await ds.listItems({ offset, limit, clean: true });
  all.push(...items);
  offset += limit;
  if (offset >= total) break;
}
console.log(all.length);
```

## Reshaping nested data

```bash
# Flatten nested object "author" → author.name, author.id
curl "https://api.apify.com/v2/datasets/DS/items?flatten=author" -H "Authorization: Bearer $APIFY_API_KEY"

# Expand a nested array "comments" into one row per comment
curl "https://api.apify.com/v2/datasets/DS/items?unwind=comments" -H "Authorization: Bearer $APIFY_API_KEY"
```

See [Datasets](../02-api-reference/06-datasets.md) and [Pagination & formats](../02-api-reference/13-pagination-and-formats.md).

Continue to [Schedule a scraper](05-schedule-a-scraper.md).
