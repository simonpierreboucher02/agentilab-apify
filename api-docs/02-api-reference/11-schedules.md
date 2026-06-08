# Schedules

> Run Actors or tasks on a cron schedule. `GET/POST /schedules`.

## Why schedules

A schedule triggers one or more Actors/tasks on a recurring cron expression — e.g. "scrape this hashtag every morning at 6 AM." No external cron needed.

## List schedules

```
GET /schedules
```

```bash
curl "https://api.apify.com/v2/schedules?limit=10" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Create a schedule

```
POST /schedules
```

```bash
curl -X POST "https://api.apify.com/v2/schedules" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "name": "daily-puppies",
        "cronExpression": "0 6 * * *",
        "timezone": "UTC",
        "isEnabled": true,
        "actions": [
          {
            "type": "RUN_ACTOR",
            "actorId": "apify~instagram-hashtag-scraper",
            "runInput": { "body": "{\"hashtags\":[\"puppies\"],\"resultsLimit\":200}", "contentType": "application/json" },
            "runOptions": { "memoryMbytes": 2048, "timeoutSecs": 600 }
          }
        ]
      }'
```

| Field | Meaning |
|-------|---------|
| `cronExpression` | Standard 5-field cron (`min hour dom mon dow`) |
| `timezone` | IANA timezone (default `UTC`) |
| `isEnabled` | Toggle without deleting |
| `actions[]` | What to run: `RUN_ACTOR` or `RUN_ACTOR_TASK` |
| `actions[].runInput` | `{ body, contentType }` — the input as a string |
| `actions[].runOptions` | `{ build, memoryMbytes, timeoutSecs }` |

### Run a saved task on a schedule

```json
{
  "name": "daily-task",
  "cronExpression": "0 6 * * *",
  "actions": [ { "type": "RUN_ACTOR_TASK", "actorTaskId": "you~daily-instagram" } ]
}
```

## Cron quick reference

| Expression | Meaning |
|------------|---------|
| `0 6 * * *` | Every day at 06:00 |
| `*/30 * * * *` | Every 30 minutes |
| `0 0 * * 1` | Every Monday at midnight |
| `0 */6 * * *` | Every 6 hours |

## Manage schedules

| Endpoint | Effect |
|----------|--------|
| `GET /schedules/{scheduleId}` | Get one |
| `PUT /schedules/{scheduleId}` | Update (cron, actions, enable/disable) |
| `DELETE /schedules/{scheduleId}` | Delete |
| `GET /schedules/{scheduleId}/log` | Recent invocation log |

## Reading results from a scheduled Actor

The schedule starts runs; it doesn't deliver data. To consume results, either:

1. Attach a [webhook](10-webhooks.md) to the Actor/task, **or**
2. Poll `GET /acts/{actorId}/runs/last/dataset/items?status=SUCCEEDED` from your app.

```bash
curl "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs/last/dataset/items?status=SUCCEEDED" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

See the [Schedule-a-scraper recipe](../06-recipes/05-schedule-a-scraper.md).

## Python / JS

```python
client.schedules().create(schedule={
  "name": "daily-puppies", "cronExpression": "0 6 * * *", "isEnabled": True,
  "actions": [{"type": "RUN_ACTOR", "actorId": "apify~instagram-hashtag-scraper",
               "runInput": {"body": '{"hashtags":["puppies"]}', "contentType": "application/json"}}]
})
```

```javascript
await client.schedules().create({
  name: 'daily-puppies', cronExpression: '0 6 * * *', isEnabled: true,
  actions: [{ type: 'RUN_ACTOR', actorId: 'apify~instagram-hashtag-scraper',
              runInput: { body: '{"hashtags":["puppies"]}', contentType: 'application/json' } }],
});
```

Continue to [Actor builds](12-actor-builds.md).
