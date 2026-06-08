# Request Queues

> The URL queue a crawler works through, with deduplication. Mostly used internally by crawler Actors; you can inspect and (if you own it) manipulate it.

## What a request queue is

A request queue stores **requests** (URLs + metadata) that a crawler still needs to process. It deduplicates by a unique key so the same URL isn't crawled twice. A run's queue id is its `defaultRequestQueueId`.

## List queues

```
GET /request-queues
```

```bash
curl "https://api.apify.com/v2/request-queues?limit=5&desc=true" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

## Get queue metadata

```
GET /request-queues/{queueId}
```

```json
{
  "data": {
    "id": "Rq8sT2vWuvw456",
    "name": null,
    "totalRequestCount": 1280,
    "handledRequestCount": 1275,
    "pendingRequestCount": 5,
    "actRunId": "HG7ML7M8z78YcAPEB"
  }
}
```

| Field | Meaning |
|-------|---------|
| `totalRequestCount` | All requests ever added |
| `handledRequestCount` | Already processed |
| `pendingRequestCount` | Still to do |

## Requests in the queue

| Endpoint | Effect |
|----------|--------|
| `GET /request-queues/{queueId}/requests` | List requests (paged) |
| `GET /request-queues/{queueId}/requests/{requestId}` | One request |
| `POST /request-queues/{queueId}/requests` | Add a request (`{ "url": "...", "uniqueKey": "..." }`) |
| `POST /request-queues/{queueId}/requests/batch` | Add up to 25 requests at once |
| `PUT /request-queues/{queueId}/requests/{requestId}` | Update a request |
| `DELETE /request-queues/{queueId}/requests/{requestId}` | Remove a request |
| `GET /request-queues/{queueId}/head` | Peek the next requests to process |

```bash
# Add a URL to a queue you own
curl -X POST "https://api.apify.com/v2/request-queues/Rq8sT2vWuvw456/requests" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "url": "https://example.com/page", "uniqueKey": "https://example.com/page" }'
```

```bash
# How far along is the crawl?
curl -s "https://api.apify.com/v2/request-queues/Rq8sT2vWuvw456" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '{ pending: .data.pendingRequestCount, handled: .data.handledRequestCount }'
```

> **Note:** For most workflows you read **dataset items** for results, not the request queue. The queue is useful to monitor crawl progress, pre-seed a crawler with start URLs, or debug stuck crawls.

## Python / JS

```python
q = client.request_queue("Rq8sT2vWuvw456")
info = q.get()
q.add_request({"url": "https://example.com/page", "uniqueKey": "https://example.com/page"})
```

```javascript
const q = client.requestQueue('Rq8sT2vWuvw456');
const info = await q.get();
await q.addRequest({ url: 'https://example.com/page', uniqueKey: 'https://example.com/page' });
```

Continue to [Actor tasks](09-actor-tasks.md).
