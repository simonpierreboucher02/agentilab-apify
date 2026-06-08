# Example — Asynchronous Run and Poll

For long-running jobs that would exceed the synchronous 300-second cap, **start** the run, **poll** its status, then **fetch** the dataset. The key lesson: `apify_start_actor` returns immediately with a run object; you drive the rest.

---

## Goal

Run a large scrape (more results than a sync call can finish in ~300 s) without hitting `408`, then harvest the data.

## Prerequisite

`APIFY_API_KEY` set. Async is the right mode when the job is big (deep crawls, hundreds/thousands of items) or you don't want to hold an HTTP connection open.

---

## Step 1 — start the run (returns immediately)

```json
{
  "name": "apify_start_actor",
  "arguments": {
    "actorId": "apify/instagram-scraper",
    "input": { "search": "nasa", "searchType": "hashtag", "resultsLimit": 1000 }
  }
}
```

**Output (the run object):**

```json
{
  "data": {
    "id": "HG7ML7M8z78Ye7M5p",
    "actId": "shu8hvrXbJbY3Eb9W",
    "status": "RUNNING",
    "startedAt": "2024-11-02T10:20:00.000Z",
    "defaultDatasetId": "9RnzGwd5sR67Bqmany",
    "defaultKeyValueStoreId": "..."
  }
}
```

Keep `data.id` (the `runId`) and `data.defaultDatasetId`.

> Optional: pass `waitForFinish` (max **60** seconds) to have the call wait briefly before returning — useful for jobs that often finish quickly.

## Step 2 — poll the run until it finishes

```json
{ "name": "apify_get_run", "arguments": { "runId": "HG7ML7M8z78Ye7M5p" } }
```

**Output (in progress, then terminal):**

```json
{ "data": { "id": "HG7ML7M8z78Ye7M5p", "status": "RUNNING" } }
```

```json
{
  "data": {
    "id": "HG7ML7M8z78Ye7M5p",
    "status": "SUCCEEDED",
    "finishedAt": "2024-11-02T10:31:12.000Z",
    "defaultDatasetId": "9RnzGwd5sR67Bqmany",
    "stats": { "computeUnits": 0.21 }
  }
}
```

Poll with a small delay (e.g. 5–10 s) — don't hammer. Terminal statuses: `SUCCEEDED`, `FAILED`, `ABORTED`, `TIMED-OUT`.

## Step 3 — fetch the dataset items

```json
{
  "name": "apify_get_dataset_items",
  "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "limit": 100, "clean": true }
}
```

Page with `offset` + `limit` until you receive fewer than `limit` items.

---

## cURL version

```bash
# 1) start the run
RUN=$(curl -s -X POST "https://api.apify.com/v2/acts/apify~instagram-scraper/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"search":"nasa","searchType":"hashtag","resultsLimit":1000}')

# 2) poll status (repeat until SUCCEEDED) — replace RUN_ID
curl -s "https://api.apify.com/v2/actor-runs/RUN_ID" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# 3) fetch items once SUCCEEDED — replace DATASET_ID
curl -s "https://api.apify.com/v2/datasets/DATASET_ID/items?limit=100&clean=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

---

## Python — start, poll, page

```python
import os, time, requests

TOKEN = os.environ["APIFY_API_KEY"]
BASE = "https://api.apify.com/v2"
H = {"Authorization": f"Bearer {TOKEN}"}

# 1) start
run = requests.post(
    f"{BASE}/acts/apify~instagram-scraper/runs",
    headers=H,
    json={"search": "nasa", "searchType": "hashtag", "resultsLimit": 1000},
).json()["data"]
run_id, dataset_id = run["id"], run["defaultDatasetId"]

# 2) poll
while True:
    status = requests.get(f"{BASE}/actor-runs/{run_id}", headers=H).json()["data"]["status"]
    if status in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
        break
    time.sleep(5)

# 3) page the dataset
items, offset = [], 0
if status == "SUCCEEDED":
    while True:
        page = requests.get(
            f"{BASE}/datasets/{dataset_id}/items",
            headers=H, params={"offset": offset, "limit": 100, "clean": "true"},
        ).json()
        items.extend(page)
        if len(page) < 100:
            break
        offset += 100
print(f"Scraped {len(items)} items (status={status})")
```

---

## Recovering a timed-out sync run

If `apify_run_actor` returned `408`, the run is **still going** on the platform. Recover it:

```json
{ "name": "apify_list_runs", "arguments": { "limit": 5, "desc": true } }
```

Take the most recent run's `id` and `defaultDatasetId`, poll `apify_get_run` until `SUCCEEDED`, then `apify_get_dataset_items`.

---

## Tips

- **Async has no 300 s cap** — use it for big jobs.
- **Poll politely** — sleep between `apify_get_run` calls; `429` if you hammer.
- **Check the status before fetching** — `FAILED`/`ABORTED` runs have no useful data.
- **Page everything** — large datasets exceed one page of 100.
- **Cost still applies** — cap `resultsLimit`; inspect `stats.computeUnits`.

See [Tools Reference](../docs/03-tools-reference.md) and the [dataset items example](dataset-items-example.md).
