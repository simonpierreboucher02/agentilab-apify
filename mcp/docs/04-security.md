# 04 — Security

The Apify MCP server handles a long-lived secret (your `APIFY_API_KEY` token) that can run Actors, spend platform usage, and read all of your account's data. Treat it accordingly.

---

## The token is access to your account — and your wallet

Your `APIFY_API_KEY` authorizes **everything your Apify account can do**: running Actors (which **cost money**), reading your datasets and key-value stores, listing runs, and managing tasks, webhooks, and schedules. Anyone who obtains it can spend your usage and read your data. Protect it like a password.

> Because runs consume billable **platform usage** (compute units, data transfer, proxy, storage), a leaked token is not just a data-exposure risk — it is a **financial** one. Cap runs and watch usage. See [Production Deployment](07-production-deployment.md).

---

## Built-in protections

| Protection | What it does |
|------------|--------------|
| **Token redaction** | The server scrubs the `apify_api_` token from logs and error messages, so the value never appears in transcripts, stack traces, or debug output. |
| **Env-only token** | The token is read **only** from `APIFY_API_KEY`. It is never accepted as a tool argument, so it cannot leak through call payloads. |
| **Typed errors** | Errors are normalized into typed envelopes (from Apify's `{ error: { type, message } }` shape) before surfacing, preventing raw upstream responses from leaking secrets. |
| **All output redacted** | Every tool's output passes through redaction, so even a generic `apify_request` response cannot echo the token. |

---

## Cost is part of your threat model

| Control | How |
|---------|-----|
| **Cap items** | Pass `maxItems` to `apify_run_actor` and `resultsLimit` (or equivalent) in the Actor `input`. |
| **Cap time & memory** | Set `timeout` (seconds) and `memory` (MB) on runs so a misbehaving Actor can't run forever. |
| **Test small** | Run on a tiny scope first (a few items / pages), confirm the output, then scale. |
| **Watch usage** | Review usage in the Apify Console; track `computeUnits` returned in run stats. |

A leaked or unbounded token can rack up real charges. Bound every run.

---

## Your responsibilities

1. **Never commit the real token.** Use the placeholder `apify_api_your-token` in any config that lands in version control. Add config files containing secrets to `.gitignore`.
2. **Inject via secret store.** In production, supply `APIFY_API_KEY` from a secrets manager or environment, not a checked-in file.
3. **Use a scoped/dedicated token where possible.** Issue a token per deployment so a leak is bounded and easy to revoke. (Apify supports scoped API tokens — restrict to the Actors/resources you need.)
4. **Rotate on suspicion.** If a token may have leaked, regenerate it in <https://console.apify.com/settings/integrations> immediately. Old token stops working.
5. **Avoid `LOG_LEVEL=debug` in shared environments.** Even with redaction, verbose logs can reveal the inputs you send and the data you scrape.

---

## Data flow and privacy

- Search terms, Actor inputs, and the data you scrape transit to Apify's API (`https://api.apify.com/v2`) and the Actors that run on the platform. Whatever you scrape is processed by Apify and the Actor per their data policies.
- Actors are published by **independent developers**. Prefer Actors with high usage, good ratings, and an official or reputable author. The Actor receives the `input` you pass — don't put secrets in Actor inputs unless the Actor requires them.
- Scraped results are stored in your account's **datasets** and **key-value stores** until you delete them — they are readable by anyone with your token.

---

## Network

- All traffic goes to `APIFY_API_BASE_URL` (default `https://api.apify.com/v2`) over HTTPS.
- If you set a custom base URL (proxy/relay), ensure it is also HTTPS and trusted — it will see your token and traffic.

---

## Checklist

- [ ] Real token stored in a secret manager, never in git.
- [ ] Config files with secrets are git-ignored.
- [ ] Per-deployment / scoped token where possible.
- [ ] Runs bounded with `maxItems` / `timeout` / `memory`.
- [ ] `LOG_LEVEL` not set to `debug` in production.
- [ ] Rotation plan if the token is exposed.
- [ ] Actors chosen for reputation (usage, rating, author).

See also: [Configuration](02-configuration.md), [Production Deployment](07-production-deployment.md).

> Verification needed: confirm token-scoping options and data-policy details with <https://docs.apify.com>.
