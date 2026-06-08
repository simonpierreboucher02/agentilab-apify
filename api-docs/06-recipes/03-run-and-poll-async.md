# Recipe: Run and Poll Asynchronously

> The canonical long-job pattern: `POST /acts/{id}/runs` → poll `GET /actor-runs/{id}` until terminal → fetch the dataset.

## Goal

Start a run that may take longer than the 300s sync cap, wait for it, then read results — without holding a connection open.

## cURL

```bash
BASE="https://api.apify.com/v2"
H=(-H "Authorization: Bearer $APIFY_API_KEY")

# 1. Start
RUN=$(curl -s "${H[@]}" -H "Content-Type: application/json" \
  -X POST "$BASE/acts/apify~website-content-crawler/runs?timeout=1800&memory=4096" \
  -d '{ "startUrls": [{ "url": "https://docs.apify.com" }], "maxCrawlPages": 200 }')

RUN_ID=$(echo "$RUN" | jq -r .data.id)
DS=$(echo "$RUN" | jq -r .data.defaultDatasetId)
echo "started run $RUN_ID"

# 2. Poll with backoff until terminal
DELAY=5
while :; do
  S=$(curl -s "${H[@]}" "$BASE/actor-runs/$RUN_ID" | jq -r .data.status)
  echo "status=$S"
  case "$S" in SUCCEEDED|FAILED|ABORTED|TIMED-OUT) break;; esac
  sleep "$DELAY"
  DELAY=$(( DELAY < 30 ? DELAY + 5 : 30 ))
done

# 3. Fetch results if successful
[ "$S" = "SUCCEEDED" ] && curl -s "${H[@]}" "$BASE/datasets/$DS/items?clean=1&fields=url,title,text"
```

## Python (SDK handles the wait)

```python
run = client.actor("apify/website-content-crawler").start(
    run_input={"startUrls": [{"url": "https://docs.apify.com"}], "maxCrawlPages": 200},
    timeout_secs=1800, memory_mbytes=4096,
)
print("started", run["id"])

finished = client.run(run["id"]).wait_for_finish()   # efficient long-poll
print("finished", finished["status"])

if finished["status"] == "SUCCEEDED":
    items = client.dataset(finished["defaultDatasetId"]).list_items(
        fields="url,title,text", clean=True
    ).items
    print(len(items), "pages")
```

## JavaScript

```javascript
const run = await client.actor('apify/website-content-crawler').start(
  { startUrls: [{ url: 'https://docs.apify.com' }], maxCrawlPages: 200 },
  { timeout: 1800, memory: 4096 },
);
console.log('started', run.id);

const finished = await client.run(run.id).waitForFinish();
console.log('finished', finished.status);

if (finished.status === 'SUCCEEDED') {
  const { items } = await client.dataset(finished.defaultDatasetId)
    .listItems({ fields: ['url', 'title', 'text'], clean: true });
  console.log(items.length, 'pages');
}
```

## Manual poll without SDK helpers (JS)

```javascript
async function waitForRun(runId) {
  let delay = 5000;
  while (true) {
    const { data } = await fetch(`https://api.apify.com/v2/actor-runs/${runId}`, {
      headers: { Authorization: `Bearer ${process.env.APIFY_API_KEY}` },
    }).then(r => r.json());
    if (['SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT'].includes(data.status)) return data;
    await new Promise(r => setTimeout(r, delay));
    delay = Math.min(delay + 5000, 30000);
  }
}
```

## Tips

- **Back off** your polling (5s → 30s) to respect rate limits.
- For production, prefer a [webhook](../05-production-patterns/01-async-runs-and-webhooks.md) over polling.
- Handle non-`SUCCEEDED` terminal states — check the log: `GET /actor-runs/{id}/log`.

Continue to [Fetch dataset items](04-fetch-dataset-items.md).
