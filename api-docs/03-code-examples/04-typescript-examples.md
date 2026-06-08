# TypeScript Examples

> The `apify-client` package ships its own types. Typed helpers for runs, datasets, and a generic fetch wrapper.

## Install

```bash
npm install apify-client
npm install -D typescript @types/node
```

## Typed client

```typescript
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_API_KEY! });
```

## Typing your dataset rows

The SDK returns items typed as `Record<string, unknown>` by default; cast to your own shape:

```typescript
interface InstagramPost {
  id: string;
  type: string;
  url: string;
  caption?: string;
  likesCount: number;
  timestamp: string;
}

const run = await client.actor('apify/instagram-hashtag-scraper').call({
  hashtags: ['puppies'],
  resultsLimit: 5,
});

const { items } = await client.dataset<InstagramPost>(run.defaultDatasetId).listItems();
items.forEach((p) => console.log(p.url, p.likesCount));
```

## A typed run-and-fetch helper

```typescript
import { ApifyClient, ActorRun } from 'apify-client';

async function scrape<T>(
  actorId: string,
  input: Record<string, unknown>,
  options?: { memory?: number; timeout?: number; maxItems?: number },
): Promise<T[]> {
  const run: ActorRun = await client.actor(actorId).call(input, options);
  if (run.status !== 'SUCCEEDED') {
    throw new Error(`Run ${run.id} ended ${run.status}`);
  }
  const { items } = await client.dataset<T>(run.defaultDatasetId).listItems({ clean: true });
  return items;
}

const posts = await scrape<InstagramPost>(
  'apify/instagram-hashtag-scraper',
  { hashtags: ['puppies'] },
  { memory: 2048, timeout: 600, maxItems: 200 },
);
```

## Generic typed `fetch` wrapper (no SDK)

```typescript
const BASE = 'https://api.apify.com/v2';

interface Envelope<T> { data: T; }
interface ApiError { error: { type: string; message: string }; }

async function apify<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.APIFY_API_KEY}`,
      'Content-Type': 'application/json',
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = (await res.json()) as ApiError;
    throw new Error(`${res.status} ${body.error?.type}: ${body.error?.message}`);
  }
  return res.json() as Promise<T>;
}

// Wrapped endpoint:
const { data: run } = await apify<Envelope<ActorRunLike>>(
  '/acts/apify~instagram-hashtag-scraper/runs',
  { method: 'POST', body: JSON.stringify({ hashtags: ['puppies'] }) },
);

// Raw-array endpoint (dataset items return no wrapper):
const items = await apify<InstagramPost[]>(
  `/datasets/${run.defaultDatasetId}/items?clean=1`,
);

interface ActorRunLike {
  id: string;
  status: string;
  defaultDatasetId: string;
  defaultKeyValueStoreId: string;
}
```

> **Note:** Remember the two response shapes: wrapped (`{ data }`) for most endpoints, **raw array** for `/datasets/{id}/items` and `run-sync-get-dataset-items`. Type them differently.

Continue to [Official SDK](05-official-sdk.md).
