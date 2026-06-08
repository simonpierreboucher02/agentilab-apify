# Glossary

> Apify terms you'll meet across this documentation.

| Term | Definition |
|------|------------|
| **Actor** | A serverless cloud program that takes a JSON input, runs in a container, and writes output to a dataset + key-value store. Identified as `username~name` in API paths. |
| **Apify Store** | The public catalog of 5,000+ Actors, searchable via `GET /store`. |
| **Run** | One execution of an Actor. Has a status, stats, cost, and default storages. |
| **Run status** | Lifecycle state: `READY`, `RUNNING`, `SUCCEEDED`, `FAILED`, `TIMING-OUT`, `TIMED-OUT`, `ABORTING`, `ABORTED`. |
| **Dataset** | Append-only, schema-less tabular storage holding the run's result rows. Read via `/datasets/{id}/items` (raw array). |
| **Key-value store** | Bucket of named records/files for a run, including `INPUT` and optional `OUTPUT`. |
| **Request queue** | Deduplicated queue of URLs a crawler still needs to visit. |
| **Task** | A saved Actor + preset input, runnable by name; overridable per run. |
| **Schedule** | A cron trigger that starts Actors/tasks automatically. |
| **Webhook** | An HTTP callback Apify POSTs to you on run events (e.g. `ACTOR.RUN.SUCCEEDED`). |
| **Build** | A compiled, versioned image of an Actor; carries the input schema and a tag like `latest`. |
| **Compute unit (CU)** | Core billing metric ≈ 1 GB of memory running for 1 hour. |
| **Input schema** | JSON Schema describing the fields an Actor accepts; lives in the build. |
| **`defaultDatasetId`** | The dataset a run wrote its rows to. |
| **`defaultKeyValueStoreId`** | The KV store holding the run's `INPUT`/`OUTPUT`/files. |
| **`defaultRequestQueueId`** | The crawl queue for the run. |
| **Sync run** | `run-sync` / `run-sync-get-dataset-items` — blocks up to 300s and returns results in one call. |
| **Async run** | `POST /acts/{id}/runs` — returns immediately; you poll or use a webhook. |
| **`waitForFinish`** | Query param (max 60s) that holds an async run request open until it finishes or times out. |
| **`maxItems`** | Cap on billable dataset items (pay-per-result Actors). |
| **`maxTotalChargeUsd`** | Hard $ ceiling for a run. |
| **Pay-per-result** | Pricing model charging per dataset item (`PRICE_PER_DATASET_ITEM`). |
| **Pay-per-event** | Pricing model charging per Actor-defined event (`PAY_PER_EVENT`). |
| **Rental** | `FLAT_PRICE_PER_MONTH` — flat monthly fee to use an Actor. |
| **Metamorph** | Transforming a running Actor into a different Actor mid-run. |
| **Resurrect** | Restarting a finished run to continue or retry it. |
| **`apify-client`** | Official SDK package name for both Python and JS/TS. |
| **MCP server** | A Model Context Protocol server exposing Apify as agent tools. |
| **Data envelope** | The `{ "data": ... }` wrapper around most responses (datasets are the exception). |
| **Tilde id** | The `username~name` form used in API URLs (slash in the UI). |

Continue to [FAQ](02-faq.md).
