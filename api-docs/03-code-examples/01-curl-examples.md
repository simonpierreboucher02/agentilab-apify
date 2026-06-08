# cURL Examples

> Copy-paste cURL for every common Apify task. All use `-H "Authorization: Bearer $APIFY_API_KEY"`.

## Setup

```bash
export APIFY_API_KEY="apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
BASE="https://api.apify.com/v2"
```

## Account check

```bash
curl "$BASE/users/me" -H "Authorization: Bearer $APIFY_API_KEY"
```

## Search the Store

```bash
curl "$BASE/store?search=instagram&sortBy=popularity&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Inspect an Actor

```bash
curl "$BASE/acts/apify~instagram-hashtag-scraper" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Run synchronously, get items (one call)

```bash
curl -X POST "$BASE/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?maxItems=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 5 }'
```

## Run asynchronously, then poll

```bash
RUN=$(curl -s -X POST "$BASE/acts/apify~instagram-hashtag-scraper/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 50 }')

RUN_ID=$(echo "$RUN" | jq -r .data.id)
DS=$(echo "$RUN" | jq -r .data.defaultDatasetId)

while :; do
  S=$(curl -s "$BASE/actor-runs/$RUN_ID" -H "Authorization: Bearer $APIFY_API_KEY" | jq -r .data.status)
  echo "status=$S"
  case "$S" in SUCCEEDED|FAILED|ABORTED|TIMED-OUT) break;; esac
  sleep 5
done

curl -s "$BASE/datasets/$DS/items?clean=1" -H "Authorization: Bearer $APIFY_API_KEY"
```

## Fetch dataset items in a specific format

```bash
# CSV download
curl "$BASE/datasets/$DS/items?format=csv&fields=url,likesCount&attachment=1" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o out.csv

# JSONL
curl "$BASE/datasets/$DS/items?format=jsonl&clean=1" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Read the INPUT / OUTPUT record

```bash
KV=$(echo "$RUN" | jq -r .data.defaultKeyValueStoreId)
curl "$BASE/key-value-stores/$KV/records/INPUT"  -H "Authorization: Bearer $APIFY_API_KEY"
curl "$BASE/key-value-stores/$KV/records/OUTPUT" -H "Authorization: Bearer $APIFY_API_KEY"
```

## List recent runs

```bash
curl "$BASE/actor-runs?desc=true&limit=5" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '.data.items[] | {id, status, usd: .usageTotalUsd}'
```

## Abort a run

```bash
curl -X POST "$BASE/actor-runs/$RUN_ID/abort?gracefully=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Use the last successful run's items (great with schedules)

```bash
curl "$BASE/acts/apify~instagram-hashtag-scraper/runs/last/dataset/items?status=SUCCEEDED&limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Create a webhook

```bash
curl -X POST "$BASE/webhooks" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "eventTypes": ["ACTOR.RUN.SUCCEEDED"],
        "condition": { "actorId": "reGe1ST3OBgYZSsZJ" },
        "requestUrl": "https://your-app.example.com/apify-webhook"
      }'
```

## Inspect pagination headers (dataset items)

```bash
curl -sD - "$BASE/datasets/$DS/items?limit=100" \
  -H "Authorization: Bearer $APIFY_API_KEY" -o /dev/null \
  | grep -i x-apify-pagination
```

Continue to [Python examples](02-python-examples.md).
