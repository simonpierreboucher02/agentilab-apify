// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient } from "../apify-client.js";
import {
  searchActorsInputSchema,
  searchActorsInputRawShape,
} from "../schemas/search-actors.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Search the public Apify Actor store (GET /store) for ready-made scrapers/automations.",
  "Provide `search` (e.g. 'instagram', 'google maps', 'amazon reviews'), optional `category`,",
  "`limit`, `offset`, `sortBy`. Returns Actors with their 'username/name' id, stats, and pricing.",
  "Pick an Actor's id, then run it with apify_run_actor. READ-ONLY (free).",
].join(" ");

export async function handleSearchActors(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(searchActorsInputSchema, args, "apify_search_actors");
    const result = await client.searchActors({
      search: params.search,
      category: params.category,
      limit: params.limit,
      offset: params.offset,
      sortBy: params.sortBy,
    });
    return toToolContent(result, "store search");
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_search_actors",
    {
      description: DESCRIPTION,
      inputSchema: searchActorsInputRawShape,
    },
    (args: unknown) => handleSearchActors(client, args),
  );
}
