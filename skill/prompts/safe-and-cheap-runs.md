# Prompt — Safe and Cheap Runs

## Purpose

A reusable prompt that keeps Apify runs **bounded and cheap** — because every run consumes billable platform usage (compute units, data transfer, proxy, storage). Use it before any `apify_run_actor` / `apify_start_actor` call.

## Reusable template

```text
Actor: {{actor_id}}                 (username/actor-name)
Goal: {{scrape_goal}}
Max items I actually need: {{max_items}}
Tested on small scope yet? {{tested}}   (yes | no)

Do this before running:
1. If {{tested}} == no: run a TINY scope first (e.g. resultsLimit 3, maxItems 3),
   confirm the output shape, THEN scale.
2. Always cap the result count:
   - set maxItems = {{max_items}} on the tool call, AND
   - set the Actor's own limit field in input (resultsLimit / maxResults / maxPages / ...).
3. Bound the run:
   - set timeout (seconds) so it can't run forever.
   - set memory (MB) to a sane value for the Actor.
4. Choose mode by expected duration:
   - quick (<= ~300s) -> apify_run_actor (sync).
   - long -> apify_start_actor + poll apify_get_run + apify_get_dataset_items.
5. Before re-running for data you already have: fetch the existing dataset by id instead.
6. After the run: read stats.computeUnits from apify_get_run and report the cost.
Never launch an uncapped run. Treat each run as a billable operation.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{actor_id}}` | The Actor to run |
| `{{scrape_goal}}` | What you need |
| `{{max_items}}` | The true item ceiling |
| `{{tested}}` | Whether a small test run has been done |

## Example (filled)

```text
Actor: compass/crawler-google-places
Goal: 50 coffee shops in Berlin with ratings.
Max items I actually need: 50
Tested on small scope yet? no
```

Expected behavior: first a 3-item test run to confirm the output, then a capped run with `maxResults: 50` and `maxItems: 50`, `timeout` set, results read from the dataset.

## Bad

```text
Run the Actor with no limits to "get everything", then figure out what we need.   # unbounded bill
```

## Good

```text
Test run (3 items) -> confirmed shape -> capped run (maxResults 50, maxItems 50, timeout set).
Reported computeUnits from apify_get_run.
```

See [reference/best-practices.md](../reference/best-practices.md) and [reference/parameters.md](../reference/parameters.md).
