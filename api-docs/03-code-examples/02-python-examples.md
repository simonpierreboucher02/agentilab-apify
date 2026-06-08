# Python Examples

> Using the official `apify-client` package (and raw `requests` where useful).

## Install

```bash
pip install apify-client
```

## Client setup

```python
import os
from apify_client import ApifyClient

client = ApifyClient(token=os.environ["APIFY_API_KEY"])
```

## Account info

```python
me = client.user("me").get()
print(me["username"], me["plan"]["id"])
```

## Search the Store

```python
page = client.store().list(search="instagram", sort_by="popularity", limit=5)
for a in page.items:
    print(a["username"], a["name"], a["stats"]["totalRuns"])
```

## Run an Actor and get items (sync)

```python
run = client.actor("apify/instagram-hashtag-scraper").call(
    run_input={"hashtags": ["puppies"], "resultsLimit": 5}
)

for item in client.dataset(run["defaultDatasetId"]).iterate_items():
    print(item["url"], item["likesCount"])
```

> `.call()` starts the run, waits for it to finish, and returns the run object. The SDK accepts the slash form `apify/...`.

## Run with options & cost caps

```python
run = client.actor("apify/instagram-hashtag-scraper").call(
    run_input={"hashtags": ["puppies"]},
    memory_mbytes=2048,
    timeout_secs=600,
    max_items=200,
)
print(run["status"], run["usageTotalUsd"])
```

## Start async, poll, then fetch

```python
run = client.actor("apify/instagram-hashtag-scraper").start(
    run_input={"hashtags": ["puppies"], "resultsLimit": 500}
)
finished = client.run(run["id"]).wait_for_finish()
print(finished["status"])

items = client.dataset(finished["defaultDatasetId"]).list_items(clean=True).items
print(len(items))
```

## Iterate a large dataset lazily

```python
ds = client.dataset(run["defaultDatasetId"])
count = 0
for item in ds.iterate_items(fields=["url", "likesCount"], clean=True):
    count += 1
print("total items:", count)
```

## Read a key-value record

```python
kv = client.key_value_store(run["defaultKeyValueStoreId"])
input_record = kv.get_record("INPUT")
print(input_record["value"])
```

## List recent runs

```python
for r in client.runs().list(desc=True, limit=5).items:
    print(r["id"], r["status"], r.get("usageTotalUsd"))
```

## Abort a run

```python
client.run(run["id"]).abort()
```

## Async client

```python
import asyncio
from apify_client import ApifyClientAsync

async def main():
    client = ApifyClientAsync(token=os.environ["APIFY_API_KEY"])
    run = await client.actor("apify/instagram-hashtag-scraper").call(
        run_input={"hashtags": ["puppies"]}
    )
    async for item in client.dataset(run["defaultDatasetId"]).iterate_items():
        print(item["url"])

asyncio.run(main())
```

## Raw `requests` (no SDK)

```python
import requests

BASE = "https://api.apify.com/v2"
H = {"Authorization": f"Bearer {os.environ['APIFY_API_KEY']}"}

resp = requests.post(
    f"{BASE}/acts/apify~instagram-hashtag-scraper/run-sync-get-dataset-items",
    headers={**H, "Content-Type": "application/json"},
    params={"maxItems": 5},
    json={"hashtags": ["puppies"], "resultsLimit": 5},
    timeout=310,  # > 300s sync cap
)
resp.raise_for_status()
items = resp.json()   # raw array, no "data" wrapper
print(len(items))
```

Continue to [JavaScript examples](03-javascript-examples.md).
