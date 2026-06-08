# Actors, Runs & Datasets — the Object Model

> The four objects you'll touch constantly — **Actor**, **run**, **dataset**, **key-value store** — and how a run moves through its lifecycle.

## The object graph

```
Actor (a program)
  └── Run (one execution)
        ├── default Dataset        → scraped rows (tabular)
        ├── default Key-value store → INPUT, OUTPUT, files
        └── default Request queue   → URLs to crawl
```

A **Task** is a saved Actor + input combination. A **Schedule** triggers Actors/tasks on a cron. A **Webhook** fires an HTTP callback on run events. A **Build** is a compiled version of an Actor.

## Actor

A reusable program. Key fields from `GET /acts/{actorId}`:

| Field | Meaning |
|-------|---------|
| `id` | 17-char Actor id |
| `name`, `username` | Together form `username~name` |
| `title`, `description` | Human metadata |
| `defaultRunOptions` | `{ build, timeoutSecs, memoryMbytes }` used if you don't override |
| `versions` | Source versions with build tags |
| `exampleRunInput` | A sample input you can copy |
| `stats` | `totalRuns`, `totalUsers`, etc. |

The input schema (which fields the Actor accepts) lives in the Actor's latest build / README.

## Run

One execution of an Actor. Key fields from `GET /actor-runs/{runId}`:

| Field | Meaning |
|-------|---------|
| `id` | 17-char run id |
| `actId` | The Actor that produced it |
| `status` | Lifecycle state (see below) |
| `startedAt`, `finishedAt` | ISO timestamps (`finishedAt` null while running) |
| `defaultDatasetId` | Where the rows are |
| `defaultKeyValueStoreId` | Where `INPUT`/`OUTPUT`/files are |
| `defaultRequestQueueId` | The crawl queue |
| `stats` | `{ computeUnits, runTimeSecs, memAvgBytes, ... }` |
| `options` | Applied `{ build, timeoutSecs, memoryMbytes, maxItems }` |
| `usageTotalUsd`, `usageUsd` | Cost so far / breakdown |
| `exitCode` | Container exit code |
| `containerUrl` | Live container URL (for running Actors) |

## Run lifecycle & statuses

```
READY ─▶ RUNNING ─┬─▶ SUCCEEDED
                  ├─▶ FAILED
                  ├─▶ TIMING-OUT ─▶ TIMED-OUT
                  └─▶ ABORTING ───▶ ABORTED
```

| Status | Terminal? | Meaning |
|--------|-----------|---------|
| `READY` | No | Queued, container starting |
| `RUNNING` | No | Executing |
| `SUCCEEDED` | **Yes** | Finished cleanly (exit 0) |
| `FAILED` | **Yes** | Finished with an error |
| `TIMING-OUT` | No | Timeout reached, shutting down |
| `TIMED-OUT` | **Yes** | Killed for exceeding `timeoutSecs` |
| `ABORTING` | No | Abort requested |
| `ABORTED` | **Yes** | Stopped by user/API |

> **Note:** Poll a run until `status` is one of the **terminal** values. The status group is also exposed as `statusMessage` and on list endpoints you can filter by `status`.

## Dataset

Append-only, schema-less, tabular storage. Items are JSON objects. Read them via `GET /datasets/{datasetId}/items` (raw array) with `offset`/`limit`/`fields`/`format`/`clean`. A run's rows live in its `defaultDatasetId`. See [Datasets](../02-api-reference/06-datasets.md).

## Key-value store

A bucket of named records, each with a value and content type. Conventions:

| Key | Holds |
|-----|-------|
| `INPUT` | The exact JSON input the run received |
| `OUTPUT` | An optional single result the Actor chose to save |
| (custom) | Screenshots, PDFs, HTML snapshots, logs |

Read a record with `GET /key-value-stores/{storeId}/records/{key}`. See [Key-value stores](../02-api-reference/07-key-value-stores.md).

## Request queue

A queue of URLs a crawler still needs to visit, with dedup. Mostly internal to crawlers; you can inspect it via `GET /request-queues/{queueId}`. See [Request queues](../02-api-reference/08-request-queues.md).

## Putting it together

```bash
# 1. Start a run
RUN=$(curl -s -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 10 }')

# 2. Extract ids
RUN_ID=$(echo "$RUN" | jq -r .data.id)
DATASET_ID=$(echo "$RUN" | jq -r .data.defaultDatasetId)

# 3. Poll until terminal, then fetch the rows
curl -s "https://api.apify.com/v2/actor-runs/$RUN_ID" -H "Authorization: Bearer $APIFY_API_KEY" | jq .data.status
curl -s "https://api.apify.com/v2/datasets/$DATASET_ID/items" -H "Authorization: Bearer $APIFY_API_KEY"
```

Continue to [The Apify Store](05-the-apify-store.md).
