# Recipe: Scrape an Instagram Hashtag

> End-to-end: search → run `apify/instagram-hashtag-scraper` → get post rows. Verified live against real Instagram data.

## Goal

Get recent public posts for a hashtag (url, caption, like count) in one call.

## cURL (sync, one call)

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?maxItems=10" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"], "resultsLimit": 10 }'
```

Response (HTTP `201`, raw array):

```json
[
  {
    "id": "3...",
    "type": "Image",
    "shortCode": "Cxxxxxx",
    "caption": "Good boy 🐶 #puppies",
    "url": "https://www.instagram.com/p/Cxxxxxx/",
    "likesCount": 1820,
    "commentsCount": 44,
    "timestamp": "2026-05-30T09:12:00.000Z",
    "ownerUsername": "some_account"
  }
]
```

## Python

```python
from apify_client import ApifyClient
client = ApifyClient(token="apify_api_...")

run = client.actor("apify/instagram-hashtag-scraper").call(
    run_input={"hashtags": ["puppies"], "resultsLimit": 10},
    memory_mbytes=2048, timeout_secs=120, max_items=10,
)

for post in client.dataset(run["defaultDatasetId"]).iterate_items(
    fields="url,caption,likesCount", clean=True
):
    print(f'{post["likesCount"]:>6}  {post["url"]}')
```

## JavaScript

```javascript
import { ApifyClient } from 'apify-client';
const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

const run = await client.actor('apify/instagram-hashtag-scraper').call(
  { hashtags: ['puppies'], resultsLimit: 10 },
  { memory: 2048, timeout: 120, maxItems: 10 },
);

const { items } = await client.dataset(run.defaultDatasetId)
  .listItems({ fields: ['url', 'caption', 'likesCount'], clean: true });

items.forEach(p => console.log(p.likesCount, p.url));
```

## Variations

| Want | Change |
|------|--------|
| Posts from a **profile** instead of a hashtag | Use `apify/instagram-scraper` with `directUrls` + `resultsType: "posts"` |
| More posts | Raise `resultsLimit` and `maxItems` (watch cost) |
| Only the top fields | `fields=url,likesCount` |
| CSV export | `?format=csv&attachment=1` on the items endpoint |

## Gotchas

- **Tilde in the path:** `apify~instagram-hashtag-scraper`, not a slash.
- **Pay-per-result:** set `maxItems` to bound cost.
- **Public data only:** private/age-gated content won't be returned.
- **Long jobs:** for thousands of posts, run async + poll (next recipes).

Continue to [Scrape Google Maps](02-scrape-google-maps.md).
