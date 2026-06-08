# Reference — Popular Actors

Go-to Apify Actors by use case, and how to choose. **Always confirm with `apify_search_actors` / `apify_get_actor`** — the Store changes, and a better or newer Actor may exist. Don't hardcode without checking.

---

## Quick picks

| Use case | Actor (`username/actor-name`) | Notes |
|----------|-------------------------------|-------|
| Instagram (general: posts, profiles, hashtags, places) | `apify/instagram-scraper` | Official, ~280k users; versatile |
| Instagram hashtags → posts/reels | `apify/instagram-hashtag-scraper` | `hashtags` required; `resultsType` posts/reels/stories |
| Instagram profiles | `apify/instagram-profile-scraper` | `usernames` required |
| Instagram posts by user | `apify/instagram-post-scraper` | `username` required |
| Instagram comments | `apify/instagram-comment-scraper` | `directUrls` required |
| Google Maps / places | `compass/crawler-google-places` | Places, reviews, ratings |
| Google search results | `apify/google-search-scraper` | Pass `queries` |
| Generic website scraping | `apify/web-scraper` | Programmable, flexible fallback |

> Live-verified: `apify/instagram-scraper`, `apify/instagram-hashtag-scraper`, and `apify/instagram-profile-scraper` are official Actors with large user bases; a search for `instagram` returns 2422 Actors.

---

## Instagram family (input cheat sheet)

| Actor | Required input | Key options |
|-------|----------------|-------------|
| `apify/instagram-hashtag-scraper` | `hashtags` (array) | `resultsType` (`posts`/`reels`/`stories`), `resultsLimit` (int), `keywordSearch` (bool) |
| `apify/instagram-profile-scraper` | `usernames` (array) | `includeAboutSection` (bool) |
| `apify/instagram-post-scraper` | `username` (array) | `resultsLimit`, `onlyPostsNewerThan`, `skipPinnedPosts` |
| `apify/instagram-comment-scraper` | `directUrls` (array) | `resultsLimit`, `includeNestedComments` |
| `apify/instagram-scraper` | one of `directUrls` / `search` | `resultsType`, `searchType`, `resultsLimit`, `searchLimit` |

> Always run `apify_get_actor` to confirm the live schema before scraping — field names and defaults can change.

---

## How to choose

1. **Search broad** — `apify_search_actors` with just the platform name.
2. **Match platform AND data type** — pick the Actor specialized for what you want (hashtags vs. profiles vs. comments).
3. **Weigh reputation** — `totalUsers`, rating, success rate, and an official/known author.
4. **Read the schema** — `apify_get_actor` for required fields and defaults.
5. **Test small** — a 3-item run to confirm output before scaling.

---

## Pricing awareness

Many popular Actors are **pay-per-event** (e.g. a few tenths of a cent per result) **on top of** platform usage (compute, proxy, storage). For example, hashtag/post/profile results are typically billed per item. Always:

- Cap `resultsLimit` / `maxItems` to control the per-item charge.
- Check the Actor's pricing on its Store page or via `apify_get_actor` (pricing field).
- Inspect `stats.computeUnits` from `apify_get_run` after a run.

---

## Categories to search

Common Store categories you can pass as `category` or use as keywords: `SOCIAL_MEDIA`, `ECOMMERCE`, `SEO`, `TRAVEL`, `NEWS`, `REAL_ESTATE`, `JOBS`, `LEAD_GENERATION`, `AI`, `DEVELOPER_TOOLS`.

> Verification needed: confirm current Actor ids, schemas, and pricing with <https://apify.com/store> and <https://docs.apify.com>.
