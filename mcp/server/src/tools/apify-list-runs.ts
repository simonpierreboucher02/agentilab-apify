// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient } from "../apify-client.js";
import {
  listRunsInputSchema,
  listRunsInputRawShape,
} from "../schemas/list-runs.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "List recent Actor runs across the account (GET /actor-runs).",
  "Optional `limit`, `offset`, `desc` (newest-first, default true), and `status` filter.",
  "Returns runs with their id, actId, status, and defaultDatasetId — handy to find a recent",
  "run and read its results. READ-ONLY (free).",
].join(" ");

export async function handleListRuns(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(listRunsInputSchema, args, "apify_list_runs");
    const query: Record<string, string | number | undefined> = {
      limit: params.limit,
      offset: params.offset,
      desc: params.desc ? "1" : "0",
      status: params.status,
    };
    const result = await client.listRuns(query);
    return toToolContent(result, "runs list");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_list_runs",
    {
      description: DESCRIPTION,
      inputSchema: listRunsInputRawShape,
    },
    (args: unknown) => handleListRuns(client, args),
  );
}
