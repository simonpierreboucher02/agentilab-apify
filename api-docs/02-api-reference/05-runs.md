# Runs

> List, get, and abort runs; understand the status lifecycle. `GET /actor-runs`, `GET /actor-runs/{runId}`, `POST /actor-runs/{runId}/abort`.

## List all account runs

```
GET /actor-runs
```

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | int | 1000 | Page size |
| `offset` | int | 0 | Skip |
| `desc` | bool | `false` | Newest first when `true` |
| `status` | string | — | Filter by status (e.g. `SUCCEEDED`, `RUNNING`) |

```bash
curl "https://api.apify.com/v2/actor-runs?desc=true&limit=5&status=SUCCEEDED" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "total": 69,
    "items": [
      { "id": "HG7ML7M8z78YcAPEB", "actId": "reGe1ST...", "status": "SUCCEEDED",
        "startedAt": "2026-05-31T10:00:00.000Z", "finishedAt": "2026-05-31T10:03:12.000Z",
        "defaultDatasetId": "9RnzPm2g6yabc123" }
    ]
  }
}
```

> **Note:** Runs of a **single** Actor: `GET /acts/{actorId}/runs`. Runs of a **task**: `GET /actor-tasks/{taskId}/runs`.

## Get one run (poll this)

```
GET /actor-runs/{runId}
```

```bash
curl "https://api.apify.com/v2/actor-runs/HG7ML7M8z78YcAPEB" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "id": "HG7ML7M8z78YcAPEB",
    "actId": "reGe1ST3OBgYZSsZJ",
    "status": "SUCCEEDED",
    "startedAt": "2026-05-31T10:00:00.000Z",
    "finishedAt": "2026-05-31T10:03:12.000Z",
    "defaultDatasetId": "9RnzPm2g6yabc123",
    "defaultKeyValueStoreId": "Kd3aLpQ9xyz789",
    "defaultRequestQueueId": "Rq8sT2vWuvw456",
    "stats": { "computeUnits": 0.012, "runTimeSecs": 192, "memAvgBytes": 1.8e9 },
    "options": { "build": "latest", "timeoutSecs": 3600, "memoryMbytes": 2048 },
    "usageTotalUsd": 0.021,
    "exitCode": 0
  }
}
```

The most useful fields when polling: `status`, `defaultDatasetId`, `defaultKeyValueStoreId`, `stats`, `usageTotalUsd`, `exitCode`.

## Status lifecycle

```
READY ─▶ RUNNING ─┬─▶ SUCCEEDED   (exitCode 0)
                  ├─▶ FAILED      (exitCode ≠ 0)
                  ├─▶ TIMING-OUT ─▶ TIMED-OUT
                  └─▶ ABORTING ───▶ ABORTED
```

| Status | Terminal? |
|--------|-----------|
| `READY`, `RUNNING`, `TIMING-OUT`, `ABORTING` | No (keep polling) |
| `SUCCEEDED`, `FAILED`, `ABORTED`, `TIMED-OUT` | **Yes** (stop polling) |

```bash
# Stop polling when terminal
case "$STATUS" in SUCCEEDED|FAILED|ABORTED|TIMED-OUT) echo done;; esac
```

## Abort a run

```
POST /actor-runs/{runId}/abort
```

```bash
curl -X POST "https://api.apify.com/v2/actor-runs/HG7ML7M8z78YcAPEB/abort" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

Optional `?gracefully=true` lets the container shut down cleanly (it receives a signal and can finish writing). The run transitions `ABORTING` → `ABORTED`.

## Other run operations

| Endpoint | Effect |
|----------|--------|
| `POST /actor-runs/{runId}/resurrect` | Restart a finished run to continue/retry |
| `POST /actor-runs/{runId}/metamorph` | Transform the run into a different Actor |
| `PUT /actor-runs/{runId}` | Update run metadata (e.g. `statusMessage`) |
| `GET /actor-runs/{runId}/log` | Stream the run log |

```bash
# Tail the log of a run
curl "https://api.apify.com/v2/actor-runs/HG7ML7M8z78YcAPEB/log" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Python / JS

```python
run = client.run("HG7ML7M8z78YcAPEB").get()
print(run["status"], run["usageTotalUsd"])
client.run("HG7ML7M8z78YcAPEB").abort()
for r in client.runs().list(status="SUCCEEDED", desc=True, limit=5).items:
    print(r["id"], r["status"])
```

```javascript
const run = await client.run('HG7ML7M8z78YcAPEB').get();
await client.run('HG7ML7M8z78YcAPEB').abort();
const { items } = await client.runs().list({ status: 'SUCCEEDED', desc: true, limit: 5 });
```

Continue to [Datasets](06-datasets.md).
