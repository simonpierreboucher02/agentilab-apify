# Recipe: Schedule a Scraper

> Run a scraper automatically on a cron, then consume each run's results via the `runs/last` shortcut or a webhook.

## Goal

Scrape `#puppies` every morning at 06:00 UTC and process the results, hands-off.

## Step 1 — (optional) Save a task

A task bundles the Actor + input so the schedule stays clean:

```bash
curl -X POST "https://api.apify.com/v2/actor-tasks" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "actId": "apify~instagram-hashtag-scraper",
        "name": "daily-puppies",
        "options": { "memoryMbytes": 2048, "timeoutSecs": 600 },
        "input": { "hashtags": ["puppies"], "resultsLimit": 200 }
      }'
```

## Step 2 — Create the schedule

### Schedule the task

```bash
curl -X POST "https://api.apify.com/v2/schedules" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "name": "daily-puppies-schedule",
        "cronExpression": "0 6 * * *",
        "timezone": "UTC",
        "isEnabled": true,
        "actions": [{ "type": "RUN_ACTOR_TASK", "actorTaskId": "you~daily-puppies" }]
      }'
```

### Or schedule the Actor directly (no task)

```bash
curl -X POST "https://api.apify.com/v2/schedules" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "name": "daily-puppies-schedule",
        "cronExpression": "0 6 * * *",
        "actions": [{
          "type": "RUN_ACTOR",
          "actorId": "apify~instagram-hashtag-scraper",
          "runInput": { "body": "{\"hashtags\":[\"puppies\"],\"resultsLimit\":200}", "contentType": "application/json" },
          "runOptions": { "memoryMbytes": 2048, "timeoutSecs": 600 }
        }]
      }'
```

## Step 3 — Consume results

The schedule starts runs but doesn't deliver data. Two options:

### A) Pull the last successful run (simplest)

```bash
curl "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs/last/dataset/items?status=SUCCEEDED&fields=url,likesCount" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```python
items = client.actor("apify/instagram-hashtag-scraper") \
    .last_run(status="SUCCEEDED").dataset().list_items(fields="url,likesCount").items
```

### B) Get pushed via webhook (real-time)

Attach a persistent webhook scoped to the Actor/task:

```bash
curl -X POST "https://api.apify.com/v2/webhooks" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "eventTypes": ["ACTOR.RUN.SUCCEEDED"],
        "condition": { "actorTaskId": "you~daily-puppies" },
        "requestUrl": "https://you.example.com/apify-webhook?secret=s3cret"
      }'
```

Then read `resource.defaultDatasetId` from the payload and fetch items. See [Webhooks](../02-api-reference/10-webhooks.md).

## Cron cheatsheet

| Expression | Runs |
|------------|------|
| `0 6 * * *` | Daily 06:00 |
| `0 */4 * * *` | Every 4 hours |
| `*/15 * * * *` | Every 15 minutes |
| `0 9 * * 1-5` | Weekdays 09:00 |

## Manage

```bash
curl "https://api.apify.com/v2/schedules" -H "Authorization: Bearer $APIFY_API_KEY"           # list
curl -X PUT "https://api.apify.com/v2/schedules/SCHED_ID" -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" -d '{ "isEnabled": false }'                              # pause
```

See [Schedules](../02-api-reference/11-schedules.md).

Continue to [Glossary](../07-reference/01-glossary.md).
