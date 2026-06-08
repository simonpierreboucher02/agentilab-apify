# Actor Tasks

> A **task** is a saved Actor + preset input you can run by name. `GET /actor-tasks`, `GET /actor-tasks/{taskId}`, `POST /actor-tasks/{taskId}/runs`.

## Why tasks

Instead of repeating the same long input every run, save it once as a task. The task remembers the Actor, the input, and run options. You then run the task — optionally overriding the input per run.

## List tasks

```
GET /actor-tasks
```

```bash
curl "https://api.apify.com/v2/actor-tasks?limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{ "data": { "total": 3, "items": [ { "id": "...", "name": "daily-instagram", "actId": "reGe1ST..." } ] } }
```

## Get a task

```
GET /actor-tasks/{taskId}
```

`taskId` is `username~task-name` (tilde) or a 17-char id.

```json
{
  "data": {
    "id": "Vv3aBcD...",
    "name": "daily-instagram",
    "actId": "reGe1ST3OBgYZSsZJ",
    "options": { "build": "latest", "timeoutSecs": 3600, "memoryMbytes": 2048 },
    "input": { "hashtags": ["puppies"], "resultsLimit": 200 }
  }
}
```

## Create a task

```
POST /actor-tasks
```

```bash
curl -X POST "https://api.apify.com/v2/actor-tasks" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "actId": "apify~instagram-hashtag-scraper",
        "name": "daily-instagram",
        "options": { "memoryMbytes": 2048, "timeoutSecs": 600 },
        "input": { "hashtags": ["puppies"], "resultsLimit": 200 }
      }'
```

## Run a task

```
POST /actor-tasks/{taskId}/runs
```

Runs with the saved input. Provide a JSON body to **override/merge** the input for this run. Supports the same query params as Actor runs (`timeout`, `memory`, `build`, `maxItems`, `waitForFinish`).

```bash
# Run with saved input
curl -X POST "https://api.apify.com/v2/actor-tasks/you~daily-instagram/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY"

# Override just the hashtags for this run
curl -X POST "https://api.apify.com/v2/actor-tasks/you~daily-instagram/runs" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["kittens"] }'
```

### Sync variants for tasks too

| Endpoint | Returns |
|----------|---------|
| `POST /actor-tasks/{taskId}/run-sync-get-dataset-items` | Items directly |
| `POST /actor-tasks/{taskId}/run-sync` | Run object |
| `GET /actor-tasks/{taskId}/runs/last/dataset/items` | Last run's items |

## Other task operations

| Endpoint | Effect |
|----------|--------|
| `PUT /actor-tasks/{taskId}` | Update input/options |
| `DELETE /actor-tasks/{taskId}` | Delete the task |
| `GET /actor-tasks/{taskId}/runs` | Runs of this task |
| `GET /actor-tasks/{taskId}/input` | The saved input only |
| `GET /actor-tasks/{taskId}/webhooks` | Webhooks on this task |

## Python / JS

```python
task = client.task("you/daily-instagram")
run = task.call(task_input={"hashtags": ["kittens"]})   # override + wait
items = client.dataset(run["defaultDatasetId"]).list_items().items
```

```javascript
const run = await client.task('you/daily-instagram').call({ hashtags: ['kittens'] });
const { items } = await client.dataset(run.defaultDatasetId).listItems();
```

> **Note:** Tasks pair naturally with [Schedules](11-schedules.md) — schedule a task to run on a cron, then read `runs/last/dataset/items`.

Continue to [Webhooks](10-webhooks.md).
