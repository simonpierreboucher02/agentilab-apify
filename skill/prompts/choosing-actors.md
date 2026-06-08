# Prompt — Choosing Actors

## Purpose

A reusable prompt that drives an agent to select the right Apify Actor for a scraping task — instead of guessing an id or building a scraper from scratch.

## Reusable template

```text
Task: {{scrape_goal}}
Target site / platform: {{platform}}
Data wanted: {{data_type}}            (posts | profiles | products | reviews | places | search results | ...)
Scale: {{scale}}                      (a few items | hundreds | thousands)
Budget posture: {{budget_posture}}    ("cheapest possible" | "balanced" | "completeness first")

Do this:
1. Search the Store: apify_search_actors with BROAD keywords (the platform name only,
   e.g. "instagram" not "instagram hashtag posts scraper"). Do at least one broad search.
2. From the results, prefer Actors that are:
   - high usage (totalUsers), well-rated, and authored by an official/reputable developer.
   - a close match for the platform AND the data type ({{data_type}}).
3. Read the chosen Actor's input schema with apify_get_actor BEFORE running.
4. Decide sync vs async by {{scale}}:
   - a few items / quick -> apify_run_actor (sync, returns items; <= ~300s cap)
   - hundreds/thousands / long -> apify_start_actor + apify_get_run + apify_get_dataset_items
5. Honor budget posture "{{budget_posture}}": cap maxItems / resultsLimit, set timeout/memory, test small first.
6. Output: chosen Actor (username/actor-name), why (match + reputation), sync-or-async, and the input you'll pass.
Never run an Actor without first reading its input schema.
```

## Variables

| Variable | Meaning |
|----------|---------|
| `{{scrape_goal}}` | What you need to extract |
| `{{platform}}` | The site/service to scrape |
| `{{data_type}}` | The kind of records wanted |
| `{{scale}}` | How many items |
| `{{budget_posture}}` | Cost preference |

## Example (filled)

```text
Task: Get recent posts for a marketing hashtag and summarize engagement.
Target site / platform: Instagram
Data wanted: posts
Scale: a few items
Budget posture: cheapest possible
```

Expected selection: search `instagram`, choose `apify/instagram-hashtag-scraper` (official, high usage), read its schema (`hashtags` required), run **sync** with `resultsLimit: 5` and `maxItems: 5`.

## Bad

```text
Build a custom Instagram scraper from scratch and crawl everything.   # ignores the Store; unbounded cost
```

## Good

```text
Chosen: apify/instagram-hashtag-scraper (official, 58k+ users, matches platform + posts).
Sync run, resultsLimit 5, maxItems 5. Schema read first (hashtags required).
```

See [reference/popular-actors.md](../reference/popular-actors.md).
