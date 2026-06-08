// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient, JsonBody } from "../apify-client.js";
import {
  startActorInputSchema,
  startActorInputRawShape,
} from "../schemas/start-actor.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Start an Actor run ASYNCHRONOUSLY (POST /acts/{actorId}/runs).",
  "Provide `actorId` and `input`, plus optional `timeout` (seconds, 0=none), `memory` (MB),",
  "`build`, and `waitForFinish` (seconds, max 60). Returns immediately with the run object",
  "(id + status); poll it with apify_get_run and read results via apify_get_dataset_items",
  "(use the run's defaultDatasetId). Best for long-running scrapes. COST NOTE: consumes Apify usage.",
].join(" ");

export async function handleStartActor(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(startActorInputSchema, args, "apify_start_actor");
    const query: Record<string, string | number | undefined> = {
      timeout: params.timeout,
      memory: params.memory,
      build: params.build,
      waitForFinish: params.waitForFinish,
    };
    const result = await client.startActor(
      params.actorId,
      params.input as JsonBody,
      query,
    );
    return toToolContent(result, `start ${params.actorId}`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_start_actor",
    {
      description: DESCRIPTION,
      inputSchema: startActorInputRawShape,
    },
    (args: unknown) => handleStartActor(client, args),
  );
}
