# Apify Skill

This skill teaches an agent how to use the **Apify API** and the **`apify-mcp` server** effectively: one API token to find web-scraping **Actors** in the Store, run them synchronously (data back immediately) or asynchronously (start → poll → fetch), and read the scraped results from datasets — while controlling cost and handling errors.

---

## What's here

| File | Purpose |
|------|---------|
| [SKILL.md](SKILL.md) | The featured playbook — 20 numbered sections, imperative voice |
| [reference/popular-actors.md](reference/popular-actors.md) | Go-to Actors by use case + how to choose |
| [reference/endpoints.md](reference/endpoints.md) | The 8 tools + pointer to API docs |
| [reference/parameters.md](reference/parameters.md) | Per-tool parameters with defaults |
| [reference/common-errors.md](reference/common-errors.md) | Error catalog + reactions |
| [reference/best-practices.md](reference/best-practices.md) | Actor choice, sync/async, cost, reliability, security |
| [recipes/find-an-actor.md](recipes/find-an-actor.md) | Discover an Actor in the Store |
| [recipes/scrape-with-an-actor.md](recipes/scrape-with-an-actor.md) | Run an Actor synchronously and get data |
| [recipes/async-run-and-poll.md](recipes/async-run-and-poll.md) | Start a long run and poll it |
| [recipes/fetch-results.md](recipes/fetch-results.md) | Page a dataset of results |
| [recipes/scrape-x-with-xquik.md](recipes/scrape-x-with-xquik.md) | Scrape X posts or public relationships with Xquik |
| [prompts/choosing-actors.md](prompts/choosing-actors.md) | Reusable Actor-selection prompt template |
| [prompts/safe-and-cheap-runs.md](prompts/safe-and-cheap-runs.md) | Reusable cost-safe-run prompt template |
| [tests/skill-evaluation.md](tests/skill-evaluation.md) | Evaluation checklist |
| [tests/failure-cases.md](tests/failure-cases.md) | Bad behaviors + corrected versions |

## Skill vs. MCP server

- The **MCP server** (`../mcp/`) is the runtime that exposes 8 callable tools.
- This **skill** is the guidance an agent reads to use those tools well.

Use both together. Start with [SKILL.md](SKILL.md).

## Quick start

1. Ensure the `apify-mcp` server is configured with `APIFY_API_KEY` (install via `curl ...prebuilt/apify.mjs`).
2. **Find** an Actor with `apify_search_actors` (broad keywords).
3. **Read** its input schema with `apify_get_actor` before running.
4. **Run** it: `apify_run_actor` (sync, quick) or `apify_start_actor` → `apify_get_run` → `apify_get_dataset_items` (async, long).
5. **Cap cost** (`maxItems`/`resultsLimit`/`timeout`/`memory`) and report the Actor, run id, and item count.

> Verification needed: confirm details with <https://docs.apify.com>.
