# Security & Tokens

> Your `apify_api_` token can run Actors (spend money) and read all your data. Treat it like a production credential.

## What a token can do

A personal API token has **full account access**: start/abort runs, read every dataset and key-value store, manage tasks/webhooks/schedules. A leak can cost money and expose scraped data.

## Rules

| Rule | Why |
|------|-----|
| Never commit tokens | Repos leak; rotate immediately if exposed |
| Never ship tokens to browsers/mobile | Client code is public — proxy via a backend |
| Use env vars / secret managers | Keep tokens out of code and logs |
| Prefer the `Authorization` header over `?token=` | URL tokens leak into logs/history |
| Use **scoped tokens** for services | Limit blast radius of a leak |
| Rotate on a schedule and on suspicion | Cheap insurance |

## Scoped tokens

Create additional tokens in [Settings → Integrations](https://console.apify.com/settings/integrations) and restrict them to specific permissions and resources (e.g. read-only on certain datasets, or run-only for certain Actors). Use a narrow scoped token for each production service.

| Token | Scope | Use |
|-------|-------|-----|
| Personal | Full account | Local dev only |
| Scoped (read) | Read specific datasets/stores | Reporting/ingestion service |
| Scoped (run) | Run specific Actors | Scraping worker |

## Never expose tokens client-side

Browsers and mobile apps can't keep secrets. Put a backend in front:

```
Browser → your backend (holds APIFY_API_KEY) → api.apify.com
```

See [Node backend](../03-code-examples/06-node-backend.md) for an allowlisted proxy.

## Webhook security

When you register a webhook, **anyone** who learns the `requestUrl` could POST to it. Defend it:

- Include a hard-to-guess secret in the URL (`https://you/apify-webhook?secret=...`) and verify it.
- Re-fetch the run via the API (`GET /actor-runs/{id}`) before trusting payload contents.
- Make handlers idempotent (deliveries can repeat).

```javascript
app.post('/apify-webhook', (req, res) => {
  if (req.query.secret !== process.env.WEBHOOK_SECRET) return res.status(401).end();
  res.status(200).end();
  // verify run via API, then process
});
```

## Data handling

- Scraped data may contain **personal data** — handle per GDPR/CCPA and the source site's terms.
- Delete datasets/KV stores you no longer need (`DELETE /datasets/{id}`); storage is billable and a liability.
- Restrict who in your org can read which tokens/resources.

## Incident response

1. **Rotate** the token in Console immediately (old token stops working).
2. **Review** recent runs (`GET /actor-runs?desc=true`) and spend (`usageTotalUsd`).
3. **Check** webhooks/schedules for unauthorized changes.
4. **Replace** the token everywhere it was used (env, secrets manager).

## Security checklist

- [ ] Token in env/secret manager, never in code or client bundles.
- [ ] `Authorization` header (not `?token=`) for server calls.
- [ ] Scoped tokens per service.
- [ ] Backend proxy with Actor allowlist for any user-facing scraping.
- [ ] Webhook secret + idempotent handler.
- [ ] Periodic rotation; immediate rotation on leak.

Continue to [Recipes: scrape Instagram hashtag](../06-recipes/01-scrape-instagram-hashtag.md).
