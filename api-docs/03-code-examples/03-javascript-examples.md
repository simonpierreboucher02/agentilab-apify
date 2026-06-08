# JavaScript Examples

> Using the official `apify-client` package, plus plain `fetch` where you want zero dependencies. Node 18+ (global `fetch`).

## Install

```bash
npm install apify-client
```

## Client setup

```javascript
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_API_KEY });
```

## Account info

```javascript
const me = await client.user('me').get();
console.log(me.username, me.plan.id);
```

## Search the Store

```javascript
const { items } = await client.store().list({ search: 'instagram', sortBy: 'popularity', limit: 5 });
items.forEach(a => console.log(a.username, a.name, a.stats.totalRuns));
```

## Run an Actor and get items (sync)

```javascript
const run = await client.actor('apify/instagram-hashtag-scraper').call({
  hashtags: ['puppies'],
  resultsLimit: 5,
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(items.map(i => i.url));
```

## Run with options & cost caps

```javascript
const run = await client.actor('apify/instagram-hashtag-scraper').call(
  { hashtags: ['puppies'] },
  { memory: 2048, timeout: 600, maxItems: 200 },
);
console.log(run.status, run.usageTotalUsd);
```

## Start async, wait, fetch

```javascript
const run = await client.actor('apify/instagram-hashtag-scraper').start(
  { hashtags: ['puppies'], resultsLimit: 500 },
);
const finished = await client.run(run.id).waitForFinish();
const { items, total } = await client.dataset(finished.defaultDatasetId).listItems({ clean: true });
console.log(total, items.length);
```

## Read a key-value record

```javascript
const kv = client.keyValueStore(run.defaultKeyValueStoreId);
const input = await kv.getRecord('INPUT');
console.log(input.value);
```

## List recent runs

```javascript
const { items: runs } = await client.runs().list({ desc: true, limit: 5 });
runs.forEach(r => console.log(r.id, r.status, r.usageTotalUsd));
```

## Abort a run

```javascript
await client.run(run.id).abort();
```

## Plain `fetch` (no SDK)

```javascript
const BASE = 'https://api.apify.com/v2';
const headers = {
  Authorization: `Bearer ${process.env.APIFY_API_KEY}`,
  'Content-Type': 'application/json',
};

// Sync run + items (raw array)
const res = await fetch(
  `${BASE}/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items?maxItems=5`,
  { method: 'POST', headers, body: JSON.stringify({ hashtags: ['puppies'], resultsLimit: 5 }) },
);
if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
const items = await res.json(); // no "data" wrapper
console.log(items.length);
```

## Plain `fetch` — async + poll

```javascript
async function runAndPoll(input) {
  const start = await fetch(`${BASE}/acts/apify~instagram-hashtag-scraper/runs`, {
    method: 'POST', headers, body: JSON.stringify(input),
  }).then(r => r.json());

  const runId = start.data.id;
  const datasetId = start.data.defaultDatasetId;

  while (true) {
    const { data } = await fetch(`${BASE}/actor-runs/${runId}`, { headers }).then(r => r.json());
    if (['SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT'].includes(data.status)) break;
    await new Promise(r => setTimeout(r, 5000));
  }

  return fetch(`${BASE}/datasets/${datasetId}/items?clean=1`, { headers }).then(r => r.json());
}
```

Continue to [TypeScript examples](04-typescript-examples.md).
