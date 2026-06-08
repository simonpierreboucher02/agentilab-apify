// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient } from "../apify-client.js";
import {
  getRunInputSchema,
  getRunInputRawShape,
} from "../schemas/get-run.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Get a run's status & metadata (GET /actor-runs/{runId}).",
  "Provide `runId` (from apify_start_actor). Returns status (READY/RUNNING/SUCCEEDED/FAILED/",
  "ABORTED/TIMED-OUT), timestamps, usage stats, and `defaultDatasetId` —",
  "fetch the results with apify_get_dataset_items once status is SUCCEEDED. READ-ONLY (free).",
].join(" ");

export async function handleGetRun(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(getRunInputSchema, args, "apify_get_run");
    const result = await client.getRun(params.runId);
    return toToolContent(result, `run ${params.runId}`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_get_run",
    {
      description: DESCRIPTION,
      inputSchema: getRunInputRawShape,
    },
    (args: unknown) => handleGetRun(client, args),
  );
}
