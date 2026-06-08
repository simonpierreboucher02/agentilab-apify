# Recipe — Async Run and Poll

## Goal

Run a long/large Actor job without hitting the synchronous 300-second cap: **start** the run, **poll** its status, then **fetch** the dataset.

## When

Big crawls or deep scrapes (hundreds/thousands of items) that won't finish in ~300 s.

## Inputs

| Input | Example |
|-------|---------|
| `actorId` | `apify/instagram-scraper` |
| `input` | The Actor input |
| `runId` | From the start response |
| `datasetId` | The run's `defaultDatasetId` |

## Steps

1. **Start** with `apify_start_actor` — returns the run object immediately.
2. Keep `data.id` (runId) and `data.defaultDatasetId`.
3. **Poll** `apify_get_run` with a delay until `status` is terminal.
4. If `SUCCEEDED`, **fetch** with `apify_get_dataset_items` (page through it).
5. Report the Actor, run id, item count, and `stats.computeUnits`.

## Example

### Step 1 — start

```json
{
  "name": "apify_start_actor",
  "arguments": {
    "actorId": "apify/instagram-scraper",
    "input": { "search": "nasa", "searchType": "hashtag", "resultsLimit": 1000 }
  }
}
```

**Output:**

```json
{ "data": { "id": "HG7ML7M8z78Ye7M5p", "status": "RUNNING", "defaultDatasetId": "9RnzGwd5sR67Bqmany" } }
```

> Optional: `waitForFinish` (max **60** s) makes the call wait briefly before returning.

### Step 2 — poll

```json
{ "name": "apify_get_run", "arguments": { "runId": "HG7ML7M8z78Ye7M5p" } }
```

**Output (eventually):**

```json
{ "data": { "id": "HG7ML7M8z78Ye7M5p", "status": "SUCCEEDED", "defaultDatasetId": "9RnzGwd5sR67Bqmany", "stats": { "computeUnits": 0.21 } } }
```

Poll every 5–10 s. Terminal statuses: `SUCCEEDED`, `FAILED`, `ABORTED`, `TIMED-OUT`.

### Step 3 — fetch

```json
{ "name": "apify_get_dataset_items", "arguments": { "datasetId": "9RnzGwd5sR67Bqmany", "limit": 100, "clean": true } }
```

## Polling pseudocode

```python
run = apify_start_actor(actorId="apify/instagram-scraper", input={...})["data"]
run_id, dataset_id = run["id"], run["defaultDatasetId"]

while True:
    status = apify_get_run(runId=run_id)["data"]["status"]
    if status in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
        break
    sleep(5)   # back off; do not hammer

if status == "SUCCEEDED":
    items = page_all(apify_get_dataset_items, dataset_id)   # offset += 100 until short page
```

## Output

The full dataset once the run succeeds. Report: *"Started `apify/instagram-scraper`, run `HG7…`, SUCCEEDED, 1000 items, 0.21 CU."*

## Edge cases

- **`status: FAILED`** → no useful data; check the run log (`apify_request` `GET /actor-runs/{id}/log`), fix input, retry.
- **Recovering a `408` sync run** → use `apify_list_runs` to find it, then poll + fetch.
- **`429` while polling** → you're polling too fast; increase the delay.

## Production notes

- Async has **no 300 s cap** — use it for large jobs.
- Poll politely; consider Apify schedules/webhooks (via `apify_request`) for recurring jobs.
- Still cap cost: `resultsLimit`, `timeout`, `memory`.

See [reference/parameters.md](../reference/parameters.md) and [fetch-results.md](fetch-results.md).
