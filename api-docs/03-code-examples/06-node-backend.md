# Node Backend

> A small Express service that exposes safe scraping endpoints and a webhook receiver — keeping your Apify token server-side.

## Why a backend

Never ship your `APIFY_API_KEY` to browsers or mobile apps. A thin backend:

- Holds the token in server env.
- Validates and constrains user input (which Actor, which limits).
- Caps cost (`maxItems`, `timeout`).
- Optionally receives webhooks and pushes results to clients.

## Install

```bash
npm install express apify-client
```

## `server.js`

```javascript
import express from 'express';
import { ApifyClient } from 'apify-client';

const app = express();
app.use(express.json());

const client = new ApifyClient({ token: process.env.APIFY_API_KEY });

// Allowlist Actors so callers can't run arbitrary (expensive) ones
const ALLOWED = new Set([
  'apify/instagram-hashtag-scraper',
  'apify/google-search-scraper',
  'compass/crawler-google-places',
]);

// POST /scrape  { actor, input }
app.post('/scrape', async (req, res) => {
  const { actor, input } = req.body ?? {};
  if (!ALLOWED.has(actor)) return res.status(400).json({ error: 'actor not allowed' });

  try {
    const run = await client.actor(actor).call(input ?? {}, {
      memory: 2048,
      timeout: 120,     // bound cost
      maxItems: 200,    // bound cost
    });
    if (run.status !== 'SUCCEEDED') {
      return res.status(502).json({ error: `run ${run.status}`, runId: run.id });
    }
    const { items } = await client.dataset(run.defaultDatasetId).listItems({ clean: true });
    res.json({ runId: run.id, count: items.length, items, costUsd: run.usageTotalUsd });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

// Async variant: start now, return runId, let a webhook finish it
app.post('/scrape-async', async (req, res) => {
  const { actor, input } = req.body ?? {};
  if (!ALLOWED.has(actor)) return res.status(400).json({ error: 'actor not allowed' });

  const run = await client.actor(actor).start(input ?? {}, {
    memory: 2048, timeout: 600, maxItems: 1000,
    webhooks: [{
      eventTypes: ['ACTOR.RUN.SUCCEEDED', 'ACTOR.RUN.FAILED'],
      requestUrl: `${process.env.PUBLIC_URL}/apify-webhook`,
    }],
  });
  res.json({ runId: run.id, status: run.status });
});

// Webhook receiver — ack fast, process async
app.post('/apify-webhook', (req, res) => {
  res.status(200).end();              // acknowledge immediately
  const { eventType, resource } = req.body ?? {};
  if (eventType === 'ACTOR.RUN.SUCCEEDED') {
    processRun(resource.id, resource.defaultDatasetId).catch(console.error);
  }
});

async function processRun(runId, datasetId) {
  const { items } = await client.dataset(datasetId).listItems({ clean: true });
  console.log(`run ${runId}: ${items.length} items`);
  // TODO: store, index, notify clients...
}

app.listen(3000, () => console.log('listening on :3000'));
```

## Run it

```bash
export APIFY_API_KEY="apify_api_..."
export PUBLIC_URL="https://your-app.example.com"
node server.js
```

```bash
curl -X POST http://localhost:3000/scrape \
  -H "Content-Type: application/json" \
  -d '{ "actor": "apify/instagram-hashtag-scraper", "input": { "hashtags": ["puppies"] } }'
```

## Hardening checklist

- [ ] Token only in server env, never in responses.
- [ ] Actor **allowlist** + per-call `maxItems`/`timeout`.
- [ ] Rate-limit your own endpoint (protect your Apify quota).
- [ ] Verify webhook authenticity (secret in `requestUrl`, or re-fetch the run).
- [ ] Make `processRun` idempotent (webhooks may retry).

See [Security & tokens](../05-production-patterns/04-security-and-tokens.md) and [Async runs & webhooks](../05-production-patterns/01-async-runs-and-webhooks.md).

Continue to [LLM agent tool](../04-agent-integrations/01-llm-agent-tool.md).
