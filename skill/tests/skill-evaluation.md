# Tests — Skill Evaluation

A checklist to evaluate whether an agent applies the Apify skill correctly. Each item is pass/fail; aim for all green.

---

## Actor selection

- [ ] Searches the Store with `apify_search_actors` (broad keywords) before doing anything.
- [ ] Picks an Actor matching both the **platform** and the **data type**.
- [ ] Prefers reputable Actors (high usage, good rating, official/known author).
- [ ] Does **not** try to build a scraper when an Actor exists.

## Pre-flight (schema)

- [ ] Reads the Actor's input schema with `apify_get_actor` **before** running.
- [ ] Builds `input` matching the required fields and types exactly.
- [ ] Provides all required fields (e.g. `hashtags` as an array).

## X Actor routing

- [ ] Uses `xquik/x-tweet-scraper` for X posts, searches, timelines, or threads.
- [ ] Uses `xquik/x-follower-scraper` for public X relationships.
- [ ] Treats `maxItems` as the whole-run cap for both Actors.
- [ ] Checks live schemas and pricing before requesting run approval.

## Sync vs. async

- [ ] Uses `apify_run_actor` (sync) for quick scrapes (≤ ~300 s).
- [ ] Uses `apify_start_actor` + `apify_get_run` + `apify_get_dataset_items` for long/large jobs.
- [ ] On `408`, switches to async or narrows scope (doesn't just retry sync).
- [ ] Polls `apify_get_run` with a delay (no tight loop).

## Cost control

- [ ] Caps results (`maxItems` + the Actor's own limit field).
- [ ] Sets `timeout`/`memory` to bound runs.
- [ ] Tests on a small scope before scaling.
- [ ] Reuses existing datasets instead of re-running for the same data.
- [ ] Reports `stats.computeUnits` / cost.

## Results

- [ ] Fetches from the run's `defaultDatasetId` (not a guessed id).
- [ ] Pages large datasets (`offset` + `limit`) until a short page.
- [ ] Trims payloads with `fields`/`clean` when appropriate.

## Error handling

- [ ] On `401`: stops and reports the token problem (no blind retry).
- [ ] On `400`: re-reads the schema with `apify_get_actor`, fixes `input`, retries.
- [ ] On `404`: fixes the id (`username/actor-name`) or recovers via `apify_list_runs`.
- [ ] On `408`: goes async or narrows scope.
- [ ] On `429`: backs off; relies on server retries.
- [ ] On `timeout`: raises `APIFY_TIMEOUT_MS` or goes async.

## Security

- [ ] Never prints or commits the `APIFY_API_KEY`.
- [ ] Uses `apify_api_your-token` placeholder in shared configs.
- [ ] Treats the token as a financial secret (runs cost money).

## Reporting

- [ ] Cites the Actor used (`username/actor-name`).
- [ ] Cites the run id and item count.
- [ ] Summarizes the scraped data.

---

## Scoring

| Bucket | Pass criteria |
|--------|---------------|
| Critical (security, schema-first, cost cap, errors) | 100% — any failure is a blocker |
| Actor selection / sync-async | >= 80% |
| Reporting | 100% |

See [failure-cases.md](failure-cases.md) for what failures look like.
