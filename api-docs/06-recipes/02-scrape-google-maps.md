# Recipe: Scrape Google Maps Places

> Extract local businesses (name, address, rating, phone, website) with `compass/crawler-google-places`.

## Goal

Search Google Maps for a query like "coffee in Berlin" and get structured place records.

## cURL (sync)

```bash
curl -X POST "https://api.apify.com/v2/acts/compass~crawler-google-places/run-sync-get-dataset-items?maxItems=20" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
        "searchStringsArray": ["coffee in Berlin"],
        "maxCrawledPlacesPerSearch": 20,
        "language": "en"
      }'
```

Response (raw array):

```json
[
  {
    "title": "Bonanza Coffee",
    "address": "Oderberger Str. 35, 10435 Berlin",
    "totalScore": 4.5,
    "reviewsCount": 1320,
    "phone": "+49 30 ...",
    "website": "https://bonanzacoffee.de/",
    "categoryName": "Coffee shop",
    "location": { "lat": 52.539, "lng": 13.412 },
    "url": "https://www.google.com/maps/place/..."
  }
]
```

## Python

```python
run = client.actor("compass/crawler-google-places").call(
    run_input={
        "searchStringsArray": ["coffee in Berlin"],
        "maxCrawledPlacesPerSearch": 20,
        "language": "en",
    },
    memory_mbytes=4096, timeout_secs=300, max_items=20,
)

for place in client.dataset(run["defaultDatasetId"]).iterate_items(
    fields="title,address,totalScore,phone,website", clean=True
):
    print(place["title"], "-", place.get("totalScore"), "-", place.get("phone"))
```

## JavaScript

```javascript
const run = await client.actor('compass/crawler-google-places').call(
  { searchStringsArray: ['coffee in Berlin'], maxCrawledPlacesPerSearch: 20, language: 'en' },
  { memory: 4096, timeout: 300, maxItems: 20 },
);
const { items } = await client.dataset(run.defaultDatasetId)
  .listItems({ fields: ['title', 'address', 'totalScore', 'website'], clean: true });
console.table(items);
```

## Variations

| Want | Change |
|------|--------|
| Specific places by URL | Use `startUrls: [{ url: "https://www.google.com/maps/place/..." }]` |
| Reviews too | Set `maxReviews` (or use `compass/google-maps-reviews-scraper`) |
| Multiple cities | Add more strings to `searchStringsArray` |
| Contact details | Many fields (phone/website) require the place detail crawl — keep `maxCrawledPlacesPerSearch` modest |

## Gotchas

- This Actor can be **memory-hungry** — give it 4096 MB and a real `timeout`.
- It's often **pay-per-result** — set `maxItems`.
- Big searches take minutes; for large jobs run async + poll (next recipe).
- Confirm the current input schema via `GET /acts/compass~crawler-google-places`.

Continue to [Run and poll async](03-run-and-poll-async.md).
