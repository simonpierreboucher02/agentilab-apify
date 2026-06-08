# Recipe — Find an Actor

## Goal

Discover an Apify Actor that scrapes the site or data type you need, and pick a reputable one.

## When

The **first step of any scrape**. There's almost certainly an existing Actor — don't build one.

## Inputs

| Input | Example |
|-------|---------|
| `search` | Broad keywords (the platform name) |
| `limit` | How many results (default `10`) |

## Steps

1. Call `apify_search_actors` with **broad** keywords (the platform name only).
2. Scan results; prefer high `totalUsers`, good ratings, official/reputable author.
3. Note the `username/actor-name` of the best match.
4. Read its input schema with `apify_get_actor` before running.

## Example

```json
{ "name": "apify_search_actors", "arguments": { "search": "instagram", "limit": 5 } }
```

**Output:**

```json
{
  "data": {
    "total": 2422,
    "items": [
      { "username": "apify", "name": "instagram-scraper", "title": "Instagram Scraper", "stats": { "totalUsers": 281879 } },
      { "username": "apify", "name": "instagram-hashtag-scraper", "title": "Instagram Hashtag Scraper", "stats": { "totalUsers": 58932 } },
      { "username": "apify", "name": "instagram-profile-scraper", "title": "Instagram Profile Scraper", "stats": { "totalUsers": 142057 } }
    ]
  }
}
```

> Live-verified: `instagram` returned **2422** Actors. The top results are official `apify/*` Actors with hundreds of thousands of users.

## Output

A shortlist of Actors. Report the chosen `username/actor-name` and why (matches platform + data type; high usage/rating; reputable author).

## Choosing well

- **Match both** the platform **and** the data type. For Instagram: hashtags → `apify/instagram-hashtag-scraper`; profiles → `apify/instagram-profile-scraper`; posts → `apify/instagram-post-scraper` or `apify/instagram-scraper`.
- **Reputation signals:** `totalUsers`, rating, success rate, official/known author.
- **Broaden if empty:** if a narrow search returns nothing, search just the platform name.

## Edge cases

- **No good match** → broaden keywords; try `apify/web-scraper` (generic) as a fallback.
- **Many similar Actors** → pick the highest usage + rating from a reputable author.
- **Need details** → `apify_get_actor` returns the full description and input schema.

## Production notes

- Re-discover Actors rather than hardcoding ids; the Store changes.
- Do at least one broad search before settling.

See [reference/popular-actors.md](../reference/popular-actors.md) and [scrape-with-an-actor.md](scrape-with-an-actor.md).
