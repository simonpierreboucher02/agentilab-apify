# Reference — Best Practices

Operating principles for scraping with Apify well: Actor choice, sync/async, cost, reliability, and security.

---

## Actor choice

- **Search the Store first** with `apify_search_actors` and broad keywords — a relevant Actor almost certainly exists. Don't build one.
- **Match platform AND data type** — hashtags vs. profiles vs. comments are different Actors.
- **Prefer reputation** — high `totalUsers`, good rating, high success rate, official/known author.
- **Read the schema** — `apify_get_actor` before every run; each Actor's `input` differs.
- **Re-discover, don't hardcode** — the Store changes; confirm ids.

## Sync vs. async (the key decision)

- **Sync (`apify_run_actor`)** — blocks, returns items directly. Use for **quick scrapes** (≤ ~300 s). Hard 300 s server cap → `408` if exceeded.
- **Async (`apify_start_actor` → `apify_get_run` → `apify_get_dataset_items`)** — for **long/large** jobs; no time cap.
- **Recover a `408`** — the run keeps going; find it with `apify_list_runs`, then fetch its dataset.
- **Poll politely** — sleep 5–10 s between `apify_get_run` calls; `waitForFinish` caps at 60 s.

## Cost (CRITICAL)

- **Every run is billable** — compute units, data transfer, proxy, storage; many Actors also charge per result (pay-per-event).
- **Always cap items** — `maxItems` + the Actor's own limit (`resultsLimit`/`maxResults`).
- **Bound the run** — set `timeout` (s) and `memory` (MB).
- **Test small first** — a 3-item run, confirm the shape, then scale.
- **Reuse datasets** — fetch existing results by id instead of re-running.
- **Watch usage** — read `stats.computeUnits` from `apify_get_run`; set account spend limits.
- Remember: successful **retries still consume usage**.

## Reliability

- Let the server handle `429`/`5xx`/timeout/network retries with backoff; don't hand-roll tight retry loops.
- Raise `APIFY_TIMEOUT_MS` for slow sync runs — or switch to async.
- On `404`, re-check the id (`username/actor-name`) or recover it via `apify_list_runs`.
- For unwrapped endpoints, use `apify_request` with the right `path`.
- **Page large datasets** — `offset` + `limit`; trim with `fields`, `clean`.

## Security

- **Never expose the API token** in output, logs, configs, or screenshots. The server redacts it; you must too.
- A leaked token **spends money** — treat it as a financial secret, not just a data one.
- Use a **per-app/scoped** token from <https://console.apify.com/settings/integrations>.
- Keep secret-bearing config out of version control; use `apify_api_your-token` in shared files.
- Rotate the token if it may have leaked. Avoid `LOG_LEVEL=debug` in shared environments.
- Actors are third-party — prefer reputable authors; don't put unrelated secrets in Actor `input`.

## Reporting

- Cite the **Actor** used (`username/actor-name`), the **run id**, the **item count**, and the **cost** (`computeUnits`).
- Summarize what was scraped; link or quote a few representative items.

---

## Do / Don't

| Do | Don't |
|----|-------|
| Search the Store first | Build a scraper from scratch |
| Read the schema with `apify_get_actor` | Run blind (→ `400`) |
| Sync for quick, async for long | Use sync for a huge crawl (→ `408`) |
| Cap `maxItems`/`resultsLimit` | Run uncapped (runaway bill) |
| Test small, then scale | Scale before confirming output |
| Use `defaultDatasetId` | Guess dataset ids |
| Poll with a delay | Hammer `apify_get_run` |
| Reuse existing datasets | Re-run for data you already have |
| Keep the token secret | Print or commit it |

See [SKILL.md](../SKILL.md) and the recipes folder.
