# Webhooks

> Get an HTTP callback when a run succeeds, fails, aborts, or times out — instead of polling. `GET/POST /webhooks`.

## Why webhooks

For async runs you'd otherwise poll. A webhook flips that: Apify `POST`s to **your** URL when a run event fires, with the run details in the payload. Ideal for "scrape finished → process the data."

## Event types

| Event | Fires when |
|-------|-----------|
| `ACTOR.RUN.CREATED` | A run is created |
| `ACTOR.RUN.SUCCEEDED` | Run finished `SUCCEEDED` |
| `ACTOR.RUN.FAILED` | Run finished `FAILED` |
| `ACTOR.RUN.ABORTED` | Run finished `ABORTED` |
| `ACTOR.RUN.TIMED_OUT` | Run finished `TIMED-OUT` |
| `ACTOR.RUN.RESURRECTED` | A run was resurrected |

## Create a webhook

```
POST /webhooks
```

```bash
curl -X POST "https://api.apify.com/v2/webhooks" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{
        "eventTypes": ["ACTOR.RUN.SUCCEEDED", "ACTOR.RUN.FAILED"],
        "condition": { "actorId": "reGe1ST3OBgYZSsZJ" },
        "requestUrl": "https://your-app.example.com/apify-webhook",
        "payloadTemplate": "{\"runId\":{{resource.id}},\"status\":{{resource.status}},\"datasetId\":{{resource.defaultDatasetId}}}"
      }'
```

| Field | Meaning |
|-------|---------|
| `eventTypes` | Which events to subscribe to |
| `condition` | Scope: `{ "actorId": ... }` or `{ "actorTaskId": ... }` (omit for account-wide) |
| `requestUrl` | Your endpoint (Apify `POST`s here) |
| `payloadTemplate` | Mustache-style template; defaults to the full event payload |
| `isAdHoc` | If `true`, fires once for a single run (see below) |

## The payload your endpoint receives

With the default payload (no `payloadTemplate`):

```json
{
  "userId": "...",
  "createdAt": "2026-05-31T10:03:12.000Z",
  "eventType": "ACTOR.RUN.SUCCEEDED",
  "eventData": { "actorId": "reGe1ST3OBgYZSsZJ", "actorRunId": "HG7ML7M8z78YcAPEB", "actorTaskId": null },
  "resource": {
    "id": "HG7ML7M8z78YcAPEB",
    "status": "SUCCEEDED",
    "defaultDatasetId": "9RnzPm2g6yabc123",
    "defaultKeyValueStoreId": "Kd3aLpQ9xyz789"
  }
}
```

Template variables available: `{{resource}}` (the full run object), `{{eventData.actorId}}`, `{{eventData.actorRunId}}`, `{{eventData.actorTaskId}}`, `{{eventType}}`, `{{userId}}`, `{{createdAt}}`.

> **Tip:** Read `resource.defaultDatasetId` from the payload and immediately `GET /datasets/{id}/items` to process results.

## Ad-hoc webhooks (per run)

Attach a one-shot webhook to a single run via the `webhooks` query param on `POST /acts/{id}/runs` (Base64-encoded JSON array of webhook objects). Use this when you don't want a persistent subscription.

## Manage webhooks

| Endpoint | Effect |
|----------|--------|
| `GET /webhooks` | List webhooks |
| `GET /webhooks/{webhookId}` | Get one |
| `PUT /webhooks/{webhookId}` | Update |
| `DELETE /webhooks/{webhookId}` | Delete |
| `GET /webhooks/{webhookId}/dispatches` | Delivery history (status, response codes, retries) |

```bash
curl "https://api.apify.com/v2/webhooks/WEBHOOK_ID/dispatches" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Delivery & retries

- Apify expects a **2xx** response; non-2xx is retried with exponential backoff.
- Make your handler **idempotent** (the same event may be delivered more than once).
- Verify authenticity by including a secret in your `requestUrl` (e.g. `?secret=...`) or validating the run via the API before trusting it.

> **Warning:** Don't do heavy work synchronously in the handler — acknowledge with `200` fast, then process asynchronously. See [Async runs & webhooks](../05-production-patterns/01-async-runs-and-webhooks.md).

Continue to [Schedules](11-schedules.md).
