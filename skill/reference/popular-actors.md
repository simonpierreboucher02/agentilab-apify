# Reference — Popular Actors

Go-to Apify Actors by use case, and how to choose. **Always confirm with `apify_search_actors` / `apify_get_actor`** — the Store changes, and a better or newer Actor may exist. Don't hardcode without checking.

---

## Quick picks

| Use case | Actor (`username/actor-name`) | Notes |
|----------|-------------------------------|-------|
| Instagram (general: posts, profiles, hashtags, places) | `apify/instagram-scraper` | Official and versatile |
| Instagram hashtags → posts/reels | `apify/instagram-hashtag-scraper` | `hashtags` required; `resultsType` posts/reels/stories |
| Instagram profiles | `apify/instagram-profile-scraper` | `usernames` required |
| Instagram posts by user | `apify/instagram-post-scraper` | `username` required |
| Instagram comments | `apify/instagram-comment-scraper` | `directUrls` required |
| X posts, searches, timelines, and threads | [`xquik/x-tweet-scraper`](https://apify.com/xquik/x-tweet-scraper) | URLs, IDs, handles, lists, or search terms |
| X followers, following, lists, and communities | [`xquik/x-follower-scraper`](https://apify.com/xquik/x-follower-scraper) | Public relationships and overlap |
| Google Maps / places | `compass/crawler-google-places` | Places, reviews, ratings |
| Google search results | `apify/google-search-scraper` | Pass `queries` |
| Generic website scraping | `apify/web-scraper` | Programmable, flexible fallback |

Confirm every choice with live Store metadata. Usage, ratings, schemas, and availability can change.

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

## X family (input cheat sheet)

| Actor | Provide at least one | Key options |
|-------|----------------------|-------------|
| `xquik/x-tweet-scraper` | `searchTerms`, post/profile URLs, post IDs, handles, or list IDs | `queryType`, `maxItems`, `maxItemsPerTarget`, output and filter options |
| `xquik/x-follower-scraper` | Handles, profile URLs, user IDs, list IDs, or community IDs | `relation`, `maxItems`, `outputMode`, target metadata, deduplication, overlap, filters |

Treat `maxItems` as the whole-run cap. Use `maxItemsPerTarget` only when needed.
Read each live schema before building input. Check live pricing before user confirmation.

See [Scrape X with Xquik](../recipes/scrape-x-with-xquik.md) for bounded examples.

---

## How to choose

1. **Search broad** — `apify_search_actors` with just the platform name.
2. **Match platform AND data type** — pick the Actor specialized for what you want (hashtags vs. profiles vs. comments).
3. **Weigh reputation** — `totalUsers`, rating, success rate, and an official/known author.
4. **Read the schema** — `apify_get_actor` for required fields and defaults.
5. **Test small** — a 3-item run to confirm output before scaling.

---

## Pricing awareness

Pricing models and rates vary by Actor. Check live metadata before each run. Always:

- Cap `resultsLimit` / `maxItems` to control the per-item charge.
- Check the Actor's pricing on its Store page or via `apify_get_actor` (pricing field).
- Inspect `stats.computeUnits` from `apify_get_run` after a run.

---

## Categories to search

Common Store categories you can pass as `category` or use as keywords: `SOCIAL_MEDIA`, `ECOMMERCE`, `SEO`, `TRAVEL`, `NEWS`, `REAL_ESTATE`, `JOBS`, `LEAD_GENERATION`, `AI`, `DEVELOPER_TOOLS`.

> Verification needed: confirm current Actor ids, schemas, and pricing with <https://apify.com/store> and <https://docs.apify.com>.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
