// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient } from "../apify-client.js";
import {
  requestInputSchema,
  requestInputRawShape,
} from "../schemas/request.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Generic Apify request — call ANY Apify v2 endpoint not covered by a dedicated tool.",
  "Provide `path` (segment after the base URL, starting with '/'), optional `method`",
  "('GET' default, plus POST/PUT/DELETE), and optional `body`. The Authorization header is added automatically. Examples:",
  "{ method:'GET', path:'/users/me' } for account info;",
  "{ method:'GET', path:'/key-value-stores/{id}/records/OUTPUT' } to read a run's OUTPUT;",
  "{ method:'POST', path:'/actor-runs/{id}/abort' } to stop a run; { method:'GET', path:'/actor-tasks' }; '/webhooks'; '/schedules'.",
  "Use a dedicated tool (apify_search_actors / apify_run_actor / apify_get_run / ...) when one exists.",
].join(" ");

export async function handleRequest(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(requestInputSchema, args, "apify_request");
    const result = await client.requestEndpoint({
      method: params.method,
      path: params.path,
      ...(params.body !== undefined ? { body: params.body } : {}),
    });
    return toToolContent(result, `${params.method} "${params.path}"`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_request",
    { description: DESCRIPTION, inputSchema: requestInputRawShape },
    (args: unknown) => handleRequest(client, args),
  );
}
