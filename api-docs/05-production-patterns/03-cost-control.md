# Cost Control

> Concrete levers to keep spend predictable: `maxItems`, `maxTotalChargeUsd`, `timeout`, `memory`, and reading cost back off every run.

## The cost model recap

You pay for **compute units** (≈ memoryGB × runtimeHours) plus any Actor monetization (per-result, per-event, or monthly rental). See [Pricing & compute units](../01-getting-started/05-pricing-and-compute-units.md).

## The five levers

| Lever | Param | Caps |
|-------|-------|------|
| Result count | `maxItems` | Billable dataset items (pay-per-result) |
| Money | `maxTotalChargeUsd` (run option) | Hard $ ceiling per run |
| Wall-clock | `timeout` (seconds) | Runtime → CU |
| Memory | `memory` (MB) | CU rate (GB·hours) |
| Scope | Actor input (`maxCrawlPages`, `resultsLimit`, …) | Work done |

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~website-content-crawler/runs?maxItems=200&timeout=600&memory=2048" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "startUrls": [{ "url": "https://docs.apify.com" }], "maxCrawlPages": 200 }'
```

## Always set these in automation

> **Warning:** A crawler with no `timeout` and a broad `startUrls` can run for hours and burn compute units. In any non-interactive code, **always** set `timeout` and (for pay-per-result Actors) `maxItems`.

```python
client.actor("apify/website-content-crawler").call(
    run_input={"startUrls": [{"url": "https://docs.apify.com"}], "maxCrawlPages": 200},
    timeout_secs=600,
    memory_mbytes=2048,
    max_items=200,
)
```

## Memory tuning

More memory = faster but more CU/hour. There's a sweet spot:

| Memory | Effect |
|--------|--------|
| Too low | Slower, may OOM-fail (wasted CU) |
| Too high | Same work, more CU/hour |

Start at the Actor's `defaultRunOptions.memoryMbytes`, then adjust based on observed `stats.computeUnits`.

## Measure every run

```bash
curl -s "https://api.apify.com/v2/actor-runs/RUN_ID" -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '{ status: .data.status, usd: .data.usageTotalUsd, cu: .data.stats.computeUnits, secs: .data.stats.runTimeSecs }'
```

Aggregate recent spend:

```bash
curl -s "https://api.apify.com/v2/actor-runs?desc=true&limit=50" -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '[.data.items[].usageTotalUsd] | add'
```

## Account-level guards

- Check plan & remaining usage: `GET /users/me` → `data.plan`.
- Set platform **usage limits / spend alerts** in the Console billing settings.
- Use **scoped tokens** for services so a leak can't run arbitrary expensive Actors.

## Cost-control checklist

- [ ] `timeout` set on every automated run.
- [ ] `maxItems` set for pay-per-result Actors.
- [ ] Consider `maxTotalChargeUsd` for a hard money ceiling.
- [ ] Memory matched to the job, not maxed by default.
- [ ] Actor input scoped (`maxCrawlPages`, `resultsLimit`).
- [ ] `fields=` used on reads to cut data-transfer.
- [ ] Spend monitored via `usageTotalUsd` and Console alerts.

Continue to [Security & tokens](04-security-and-tokens.md).
