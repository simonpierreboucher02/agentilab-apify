# All Endpoints

> A single-page index of the Apify API v2 surface. Base URL `https://api.apify.com/v2`. All requests authenticated with `Authorization: Bearer $APIFY_API_KEY`.

> **Reminder:** Actor/task ids in paths use a **tilde** (`username~name`). Most responses are `{ "data": ... }`; **dataset item** endpoints return a raw array.

## Account

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/users/me` | Account info, plan, limits |
| GET | `/users/{userId}` | Public user info |

## Store

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/store` | Search public Actors |

## Actors

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/acts` | List your Actors |
| GET | `/acts/{actorId}` | Actor detail (defaultRunOptions, example input) |
| GET | `/acts/{actorId}/versions` | Source versions |
| GET | `/acts/{actorId}/builds` | Build history |
| POST | `/acts/{actorId}/builds` | Trigger a build |
| GET | `/acts/{actorId}/runs` | Runs of this Actor |
| GET | `/acts/{actorId}/webhooks` | Webhooks on this Actor |

## Run an Actor

| Method | Path | Returns |
|--------|------|---------|
| POST | `/acts/{actorId}/runs` | Run object (async) |
| POST | `/acts/{actorId}/run-sync` | Run object (blocks; OUTPUT record) |
| POST | `/acts/{actorId}/run-sync-get-dataset-items` | **Dataset items** (blocks) |
| GET | `/acts/{actorId}/runs/last` | Last run |
| GET | `/acts/{actorId}/runs/last/dataset/items` | Last run's items |
| GET | `/acts/{actorId}/runs/last/key-value-store/records/{key}` | Last run's record |

## Runs

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/actor-runs` | List all runs (`status`, `desc`, `limit`, `offset`) |
| GET | `/actor-runs/{runId}` | Poll a run |
| GET | `/actor-runs/{runId}/log` | Run log |
| POST | `/actor-runs/{runId}/abort` | Abort (`?gracefully=true`) |
| POST | `/actor-runs/{runId}/resurrect` | Restart a finished run |
| POST | `/actor-runs/{runId}/metamorph` | Morph into another Actor |
| PUT | `/actor-runs/{runId}` | Update run metadata |

## Datasets

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/datasets` | List datasets |
| GET | `/datasets/{datasetId}` | Metadata (itemCount) |
| GET | `/datasets/{datasetId}/items` | **Items** (raw array, formats/filters) |
| POST | `/datasets/{datasetId}/items` | Append items |
| PUT | `/datasets/{datasetId}` | Rename/update |
| DELETE | `/datasets/{datasetId}` | Delete |

## Key-value stores

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/key-value-stores` | List stores |
| GET | `/key-value-stores/{storeId}` | Metadata |
| GET | `/key-value-stores/{storeId}/keys` | List keys (cursor paging) |
| GET | `/key-value-stores/{storeId}/records/{key}` | **Read a record** |
| PUT | `/key-value-stores/{storeId}/records/{key}` | Write a record |
| DELETE | `/key-value-stores/{storeId}/records/{key}` | Delete a record |

## Request queues

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/request-queues` | List queues |
| GET | `/request-queues/{queueId}` | Metadata (pending/handled) |
| GET | `/request-queues/{queueId}/requests` | List requests |
| POST | `/request-queues/{queueId}/requests` | Add a request |
| POST | `/request-queues/{queueId}/requests/batch` | Add up to 25 |
| GET | `/request-queues/{queueId}/head` | Peek next requests |

## Actor tasks

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/actor-tasks` | List tasks |
| POST | `/actor-tasks` | Create a task |
| GET | `/actor-tasks/{taskId}` | Task detail |
| PUT/DELETE | `/actor-tasks/{taskId}` | Update / delete |
| POST | `/actor-tasks/{taskId}/runs` | Run a task |
| POST | `/actor-tasks/{taskId}/run-sync-get-dataset-items` | Run + items |
| GET | `/actor-tasks/{taskId}/runs/last/dataset/items` | Last task run's items |

## Webhooks

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/webhooks` | List webhooks |
| POST | `/webhooks` | Create |
| GET/PUT/DELETE | `/webhooks/{webhookId}` | Get/update/delete |
| GET | `/webhooks/{webhookId}/dispatches` | Delivery history |

## Schedules

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/schedules` | List schedules |
| POST | `/schedules` | Create |
| GET/PUT/DELETE | `/schedules/{scheduleId}` | Get/update/delete |
| GET | `/schedules/{scheduleId}/log` | Invocation log |

## Builds

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/actor-builds` | List all builds |
| GET | `/actor-builds/{buildId}` | Build detail (+ inputSchema) |
| POST | `/actor-builds/{buildId}/abort` | Cancel build |
| GET | `/actor-builds/{buildId}/log` | Build log |

## Logs

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/logs/{buildOrRunId}` | Generic log endpoint |

> **Note:** `/acts/...` and `/actors/...` are interchangeable prefixes. Endpoints accept the legacy `/v2/acts` and the newer `/v2/actors` equally.

See the full upstream reference: [docs.apify.com/api/v2](https://docs.apify.com/api/v2).
