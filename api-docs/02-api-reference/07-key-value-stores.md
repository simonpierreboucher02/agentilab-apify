# Key-Value Stores

> Named records & files for a run — the `INPUT` it received, an optional `OUTPUT`, and any screenshots/PDFs/HTML it saved.

## What a key-value store holds

A KV store is a bucket of records, each identified by a **key** and carrying a value with a content type. Conventions for run-default stores:

| Key | Holds |
|-----|-------|
| `INPUT` | The exact JSON input the run received |
| `OUTPUT` | An optional single result the Actor chose to save |
| (custom) | Binary files: screenshots, PDFs, HTML snapshots, logs |

A run's store id is its `defaultKeyValueStoreId`.

## List stores

```
GET /key-value-stores
```

```bash
curl "https://api.apify.com/v2/key-value-stores?limit=5&desc=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Get store metadata

```
GET /key-value-stores/{storeId}
```

```json
{ "data": { "id": "Kd3aLpQ9xyz789", "name": null, "actId": "...", "actRunId": "..." } }
```

## List keys in a store

```
GET /key-value-stores/{storeId}/keys
```

| Param | Description |
|-------|-------------|
| `limit` | Max keys (default 1000) |
| `exclusiveStartKey` | Cursor — start after this key |

```bash
curl "https://api.apify.com/v2/key-value-stores/Kd3aLpQ9xyz789/keys" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{ "data": { "items": [ { "key": "INPUT", "size": 64 }, { "key": "OUTPUT", "size": 2048 } ], "count": 2, "isTruncated": false } }
```

> **Note:** KV-store key listing uses **cursor** pagination (`exclusiveStartKey` + `isTruncated` / `nextExclusiveStartKey`), unlike datasets which use `offset`/`limit`. See [Pagination & formats](13-pagination-and-formats.md).

## Read a record

```
GET /key-value-stores/{storeId}/records/{key}
```

This returns the **raw value** with the record's stored content type — not a `data` envelope.

```bash
# Read the INPUT the run got
curl "https://api.apify.com/v2/key-value-stores/Kd3aLpQ9xyz789/records/INPUT" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Read the OUTPUT record
curl "https://api.apify.com/v2/key-value-stores/Kd3aLpQ9xyz789/records/OUTPUT" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Download a binary record (e.g. a screenshot)
curl "https://api.apify.com/v2/key-value-stores/Kd3aLpQ9xyz789/records/screenshot.png" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o screenshot.png
```

A missing key returns `404 record-not-found`.

## Write / delete a record

```
PUT    /key-value-stores/{storeId}/records/{key}
DELETE /key-value-stores/{storeId}/records/{key}
```

The `Content-Type` header you send becomes the record's stored content type.

```bash
curl -X PUT "https://api.apify.com/v2/key-value-stores/Kd3aLpQ9xyz789/records/mykey" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{"hello":"world"}'

curl -X DELETE "https://api.apify.com/v2/key-value-stores/Kd3aLpQ9xyz789/records/mykey" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Get the last run's OUTPUT

A useful shortcut for Actors that write a single `OUTPUT` record:

```bash
curl "https://api.apify.com/v2/acts/apify~some-actor/runs/last/key-value-store/records/OUTPUT" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Python / JS

```python
store = client.key_value_store("Kd3aLpQ9xyz789")
record = store.get_record("OUTPUT")     # -> {"key": "OUTPUT", "value": ..., "contentType": ...}
print(record["value"])
store.set_record("note", {"saved": True})
keys = store.list_keys()
```

```javascript
const store = client.keyValueStore('Kd3aLpQ9xyz789');
const record = await store.getRecord('OUTPUT');
console.log(record.value);
await store.setRecord({ key: 'note', value: { saved: true } });
const { items } = await store.listKeys();
```

Continue to [Request queues](08-request-queues.md).
