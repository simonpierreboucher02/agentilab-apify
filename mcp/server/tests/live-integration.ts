/**
 * Gated LIVE integration test for the Apify MCP server.
 *
 * This script makes REAL calls to the Apify API. Reads (store search, get
 * actor, list runs) are free/idempotent. The actual Actor run is gated behind
 * APIFY_LIVE_RUN=1 because it consumes compute/usage credits. Run it explicitly:
 *
 *     APIFY_API_KEY=apify_api_... npm run test:live
 *
 * Behavior:
 *   - If APIFY_API_KEY is not set, it prints a skip notice and exits 0.
 *   - Otherwise it runs search-actors, get-actor, list-runs, plus a
 *     validation-error and bad-token redaction check. Exits 1 on failure.
 */

import { loadConfig } from "../src/config.js";
import { ApifyClient } from "../src/apify-client.js";
import { registerSecret } from "../src/utils/sanitize.js";
import {
  handleSearchActors,
  handleGetActor,
  handleRunActor,
  handleGetRun,
  handleGetDatasetItems,
  handleListRuns,
} from "../src/tools.js";

const KEY = process.env.APIFY_API_KEY;

if (!KEY) {
  console.log(
    "test:live SKIPPED - APIFY_API_KEY is not set. " +
      "Set it to run live API checks: APIFY_API_KEY=apify_api_... npm run test:live",
  );
  process.exit(0);
}

let pass = 0;
let fail = 0;

function ok(label: string, cond: boolean, detail = ""): void {
  console.log(`  [${cond ? "PASS" : "FAIL"}] ${label} ${detail}`.trimEnd());
  cond ? pass++ : fail++;
}

function noLeak(label: string, payload: unknown): void {
  if (KEY && JSON.stringify(payload).includes(KEY)) {
    console.log(`  [FAIL] ${label}: TOKEN LEAKED INTO OUTPUT`);
    fail++;
  }
}

function textOf(result: { content?: Array<{ text?: string }> }): string {
  return result?.content?.[0]?.text ?? "";
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  registerSecret(cfg.apiKey);
  const client = new ApifyClient(cfg);

  console.log("\n=== 1) apify_search_actors (free) ===");
  {
    const r = await handleSearchActors(client, { search: "instagram", limit: 3 });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: { items?: unknown[] } };
      ok("got store items", (d.data?.items?.length ?? 0) > 0, `(${d.data?.items?.length})`);
    }
    noLeak("search", r);
  }

  console.log("\n=== 2) apify_get_actor (free) ===");
  {
    const r = await handleGetActor(client, { actorId: "apify/instagram-hashtag-scraper" });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 50)})`);
    noLeak("get-actor", r);
  }

  console.log("\n=== 3) apify_list_runs (free) ===");
  let datasetId: string | undefined;
  {
    const r = await handleListRuns(client, { limit: 3 });
    const t = textOf(r);
    ok("isError falsy", !r.isError);
    if (!r.isError) {
      const d = JSON.parse(t) as { data?: { items?: Array<{ defaultDatasetId?: string }> } };
      datasetId = d.data?.items?.find((x) => x.defaultDatasetId)?.defaultDatasetId;
    }
    noLeak("list-runs", r);
  }

  console.log("\n=== 4) apify_get_dataset_items (from a recent run, free) ===");
  if (datasetId) {
    const r = await handleGetDatasetItems(client, { datasetId, limit: 2 });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 40)})`);
    noLeak("dataset", r);
  } else {
    ok("skipped (no recent run with a dataset)", true);
  }

  console.log("\n=== 5) validation error (no API call) ===");
  {
    const r = await handleGetActor(client, {} as unknown as { actorId: string });
    ok("isError true on missing actorId", r.isError === true);
    noLeak("validation", r);
  }

  console.log("\n=== 6) bad token -> error, token redacted ===");
  {
    const bad = new ApifyClient({ ...cfg, apiKey: "apify_api_TOTALLYinvalid000000000000", maxRetries: 0 });
    const r = await handleSearchActors(bad, { search: "x" });
    // Store search may be public; if it still succeeds, just assert no leak.
    ok("token redacted", !textOf(r).includes("apify_api_TOTALLYinvalid000000000000"));
  }

  if (process.env.APIFY_LIVE_RUN === "1") {
    console.log("\n=== 7) apify_run_actor (BILLED; consumes usage) ===");
    const r = await handleRunActor(client, {
      actorId: "apify/instagram-hashtag-scraper",
      input: { hashtags: ["apify"], resultsLimit: 1 },
      timeout: 90,
      maxItems: 1,
    });
    ok("isError falsy", !r.isError, `(${textOf(r).slice(0, 50)})`);
    noLeak("run", r);
  } else {
    console.log("\n=== 7) apify_run_actor SKIPPED (set APIFY_LIVE_RUN=1; consumes usage) ===");
  }

  console.log(`\n======== RESULT: ${pass} passed, ${fail} failed ========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("live test crashed:", err?.message ?? err);
  process.exit(1);
});
