// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient } from "../apify-client.js";
import {
  getActorInputSchema,
  getActorInputRawShape,
} from "../schemas/get-actor.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Retrieve an Actor's details (GET /acts/{actorId}).",
  "Provide `actorId` in 'username/actor-name' form (e.g. 'apify/instagram-scraper').",
  "Returns the Actor object incl. description, default run options, and input-schema reference —",
  "read this before running so you can build a valid `input`. READ-ONLY (free).",
].join(" ");

export async function handleGetActor(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(getActorInputSchema, args, "apify_get_actor");
    const result = await client.getActor(params.actorId);
    return toToolContent(result, `actor ${params.actorId}`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_get_actor",
    {
      description: DESCRIPTION,
      inputSchema: getActorInputRawShape,
    },
    (args: unknown) => handleGetActor(client, args),
  );
}
