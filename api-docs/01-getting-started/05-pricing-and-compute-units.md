# Pricing & Compute Units

> What you pay for: **compute units** (CU) plus, depending on the Actor, a **rental** or **pay-per-result** charge. How to read cost off a run.

## The two cost layers

| Layer | What it is | Always charged? |
|-------|-----------|-----------------|
| **Platform usage (compute units)** | CPU-memory-time of the run + storage/proxy/data transfer | Yes |
| **Actor monetization** | The developer's price: rental or per-result | Only for paid Actors |

### Compute units (CU)

A **compute unit** is the platform's core billing metric: roughly **1 GB of memory running for 1 hour**. A run using 2 GB for 30 minutes consumes ~1 CU. Your plan includes a monthly CU allowance; overage is billed per CU.

```
CU ≈ memoryGB × runtimeHours
```

You also pay (usually small) for: dataset/KV-store **storage**, **data transfer**, **proxy** usage, and **request-queue** operations.

### Actor monetization models

| Model | You pay | Field on Store entry |
|-------|---------|----------------------|
| Free / open source | Only platform CUs | `pricingModel: FREE` |
| Pay per result | Per dataset item produced | `PRICE_PER_DATASET_ITEM` |
| Pay per event | Per billable event the Actor defines | `PAY_PER_EVENT` |
| Monthly rental | Flat fee per month + CUs | `FLAT_PRICE_PER_MONTH` |

## Reading cost off a run

Every run object reports its cost:

```bash
curl -s "https://api.apify.com/v2/actor-runs/RUN_ID" \
  -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '{ status: .data.status, usd: .data.usageTotalUsd, cu: .data.stats.computeUnits }'
```

```json
{ "status": "SUCCEEDED", "usd": 0.014, "cu": 0.007 }
```

| Field | Meaning |
|-------|---------|
| `stats.computeUnits` | CUs consumed |
| `usageTotalUsd` | Total $ for the run |
| `usageUsd` | Itemized $ breakdown (compute, proxy, storage…) |
| `chargedEventCounts` | For pay-per-event Actors |

## Capping cost per run

| Control | Param | Effect |
|---------|-------|--------|
| Limit results | `maxItems` | Stops billing after N dataset items (pay-per-result) |
| Limit money | `maxTotalChargeUsd` (in run options) | Hard $ ceiling for the run |
| Limit time | `timeout` (seconds) | Kills the run; bounds CU usage |
| Limit memory | `memory` (MB) | Lower memory → fewer CUs/hour (but slower) |

```bash
curl -X POST "https://api.apify.com/v2/acts/apify~instagram-hashtag-scraper/runs?maxItems=100&timeout=120&memory=1024" \
  -H "Authorization: Bearer $APIFY_API_KEY" -H "Content-Type: application/json" \
  -d '{ "hashtags": ["puppies"] }'
```

> **Warning:** A misconfigured crawler can run for hours and burn CUs. Always set `timeout` and (for pay-per-result Actors) `maxItems` in automated systems. See [Cost control](../05-production-patterns/03-cost-control.md).

## Checking your plan & remaining usage

```bash
curl -s "https://api.apify.com/v2/users/me" -H "Authorization: Bearer $APIFY_API_KEY" \
  | jq '.data.plan'
```

The test account used to verify these docs is on the **SCALE** plan.

Continue to [Store search](../02-api-reference/01-store-search.md).
