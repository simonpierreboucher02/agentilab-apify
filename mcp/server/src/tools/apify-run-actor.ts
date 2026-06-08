// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient, JsonBody } from "../apify-client.js";
import {
  runActorInputSchema,
  runActorInputRawShape,
} from "../schemas/run-actor.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Run an Actor SYNCHRONOUSLY and return its scraped items",
  "(POST /acts/{actorId}/run-sync-get-dataset-items). Provide `actorId` and `input` (the Actor's",
  "input JSON, e.g. { hashtags:['apify'], resultsLimit:10 }), plus optional `timeout` (seconds),",
  "`memory` (MB), `maxItems`, `format`. The call BLOCKS until the run finishes and returns the",
  "dataset rows directly. Best for quick scrapes; use apify_start_actor for long runs.",
  "COST NOTE: this runs a real Actor and consumes Apify compute/usage credits.",
].join(" ");

export async function handleRunActor(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(runActorInputSchema, args, "apify_run_actor");
    const query: Record<string, string | number | undefined> = {
      timeout: params.timeout,
      memory: params.memory,
      maxItems: params.maxItems,
      format: params.format,
    };
    const result = await client.runActorSync(
      params.actorId,
      params.input as JsonBody,
      query,
    );
    return toToolContent(result, `run ${params.actorId}`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_run_actor",
    {
      description: DESCRIPTION,
      inputSchema: runActorInputRawShape,
    },
    (args: unknown) => handleRunActor(client, args),
  );
}
