# Environment Variables

> Keep your token out of source code. Standard variable name across these docs: `APIFY_API_KEY`.

## The token variable

```bash
export APIFY_API_KEY="apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
```

> **Note:** The official `apify-client` SDKs read the token you pass to the constructor. There is no enforced env-var name, so we standardize on `APIFY_API_KEY`. (Apify's own tooling sometimes uses `APIFY_TOKEN`; both are just conventions — pick one and use it consistently.)

## A `.env` file (git-ignored)

```bash
# .env
APIFY_API_KEY=apify_api_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
```

```bash
# .gitignore
.env
```

## Loading it

### Python (`python-dotenv`)

```python
import os
from dotenv import load_dotenv
from apify_client import ApifyClient

load_dotenv()
client = ApifyClient(token=os.environ["APIFY_API_KEY"])
```

### Node.js

```javascript
import 'dotenv/config';
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_API_KEY });
```

### Shell profile (persistent for cURL)

```bash
echo 'export APIFY_API_KEY="apify_api_..."' >> ~/.zshrc
source ~/.zshrc
curl "https://api.apify.com/v2/users/me" -H "Authorization: Bearer $APIFY_API_KEY"
```

## Useful related variables

| Variable | Purpose |
|----------|---------|
| `APIFY_API_KEY` | Your API token (used in all examples here) |
| `APIFY_API_BASE_URL` | Override the base URL `https://api.apify.com/v2` (rarely needed) |

> **Inside an Actor** (when you write your own Actor that runs on the platform) the runtime injects many variables automatically — `APIFY_TOKEN`, `APIFY_DEFAULT_DATASET_ID`, `APIFY_DEFAULT_KEY_VALUE_STORE_ID`, `ACTOR_RUN_ID`, etc. Those are for code running *on* Apify, not for calling the API *from outside*.

## Verifying

```bash
test -n "$APIFY_API_KEY" && echo "set" || echo "MISSING"
```

Continue to [Pricing & compute units](05-pricing-and-compute-units.md).
