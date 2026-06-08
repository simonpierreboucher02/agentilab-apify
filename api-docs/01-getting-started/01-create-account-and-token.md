# Create an Account & API Token

> Sign up, grab your `apify_api_...` token from Console, and verify it with one request.

## 1. Create an account

Sign up at [console.apify.com/sign-up](https://console.apify.com/sign-up). The free tier includes monthly platform credits, enough to test most Actors. Paid plans (Starter, Scale, Business) add more compute and concurrency.

## 2. Get your API token

1. Open the Console.
2. Go to **Settings → Integrations**: [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations).
3. Copy your **Personal API token** — it starts with `apify_api_`.

```
apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

> **Warning:** This token grants full access to your account (running Actors costs money, reading data exposes it). Never commit it or paste it into client-side code. See [Security & tokens](../05-production-patterns/04-security-and-tokens.md).

## 3. Store it as an environment variable

```bash
export APIFY_API_KEY="apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
```

Add it to a `.env` (git-ignored) for projects:

```bash
# .env
APIFY_API_KEY=apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

See [Environment variables](04-environment-variables.md).

## 4. Verify it works

```bash
curl "https://api.apify.com/v2/users/me" \
  -H "Authorization: Bearer $APIFY_API_KEY"
```

```json
{
  "data": {
    "id": "...",
    "username": "your-username",
    "plan": { "id": "SCALE", "maxMonthlyUsageUsd": 499 },
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

A `401` means the token is wrong; a `200` with your username means you're ready.

## 5. (Optional) Scoped tokens

You can create additional tokens with limited scopes (e.g. read-only, or restricted to specific Actors/datasets) in the same Integrations page. Use a narrowly scoped token for production services.

## Token types at a glance

| Token | Scope | Use |
|-------|-------|-----|
| Personal API token | Full account | Local dev, scripts |
| Scoped token | Restricted resources/permissions | Production, sharing |

Continue to [Authentication](02-authentication.md).
