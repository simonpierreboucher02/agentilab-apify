# Troubleshooting

> Symptom → cause → fix for the problems you'll actually hit.

## Auth & access

| Symptom | Cause | Fix |
|---------|-------|-----|
| `401 token-not-found` | Token missing/wrong/quoted oddly | Re-check `echo $APIFY_API_KEY`; no surrounding quotes in the var |
| `401` only in code, fine in cURL | Token not loaded (env/`.env`) | Confirm `load_dotenv()` / `dotenv/config`; print a masked prefix |
| `403 insufficient-permissions` | Scoped token too narrow, or not your resource | Use a broader token / check ownership |
| `402 usage-limit-exceeded` | Plan credit/usage limit hit | Wait for reset or upgrade; check `GET /users/me` plan |

## "Not found" errors

| Symptom | Cause | Fix |
|---------|-------|-----|
| `404` on a known Actor | Slash instead of tilde in URL | Use `apify~name`, not `apify/name` |
| `404 record-not-found` on dataset | Wrong/expired dataset id | Re-read `defaultDatasetId` from the run |
| `404` on KV record | Key doesn't exist / case mismatch | List keys: `/key-value-stores/{id}/keys` |

## Run problems

| Symptom | Cause | Fix |
|---------|-------|-----|
| `408 request-timeout` on sync run | Job > 300s | Switch to async `POST /acts/{id}/runs` + poll/webhook |
| Run ends `FAILED` | Actor error or bad input | Read `GET /actor-runs/{id}/log`; check input vs schema |
| Run ends `TIMED-OUT` | `timeout` too low for the work | Raise `timeout`, or reduce scope (`maxCrawlPages`) |
| Run stuck `READY` a long time | Account at concurrency limit | Wait / abort other runs / upgrade plan |
| Empty `[]` but `200` | No results, or read wrong dataset | Verify run `SUCCEEDED`, check `itemCount` on the dataset |
| Started **two** runs unexpectedly | Retried `POST /runs` after a client timeout | Don't blind-retry POSTs; check `runs?limit=1&desc=true` first |

## Data problems

| Symptom | Cause | Fix |
|---------|-------|-----|
| Items missing fields | Field is hidden (`#`) or empty | Add `clean=0`; check the actual keys returned |
| CSV/XLSX missing columns | > 2,000 columns (table cap) | Use `fields=` to narrow, or export JSON/JSONL |
| Nested data hard to use | Deeply nested objects/arrays | `flatten=field` or `unwind=field` |
| Only first page returned | Hit default `limit` | Paginate with `offset`/`limit`; check `X-Apify-Pagination-Total` |
| Excel shows garbled accents | Missing BOM | Add `?bom=1` to the CSV/XLSX export |

## Rate limiting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Frequent `429` | Polling too fast / fan-out reads | Back off (5s→30s), use webhooks, batch reads (`limit=1000`) |
| `429` despite low traffic | Per-resource limit on one hot resource | Spread load; cache reads |

## Webhooks

| Symptom | Cause | Fix |
|---------|-------|-----|
| Webhook never fires | URL not public / wrong event/condition | Test endpoint publicly; verify `eventTypes` + `condition` |
| Processed twice | Duplicate delivery | Make handler idempotent (key by `runId`) |
| Apify keeps retrying | Your handler didn't return 2xx | ACK with `200` immediately, process async |

## Quick diagnostics

```bash
# Token & plan OK?
curl -s "https://api.apify.com/v2/users/me" -H "Authorization: Bearer $APIFY_API_KEY" | jq '.data.username, .data.plan.id'

# Last run + why it ended
curl -s "https://api.apify.com/v2/actor-runs?desc=true&limit=1" -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '.data.items[0] | {id, status, exitCode, usd: .usageTotalUsd}'

# Tail a run log
curl -s "https://api.apify.com/v2/actor-runs/RUN_ID/log" -H "Authorization: Bearer $APIFY_API_KEY" | tail -50
```

Continue to [Actor cheatsheet](04-actor-cheatsheet.md).
