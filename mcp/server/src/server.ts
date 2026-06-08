/**
 * MCP server assembly.
 *
 * NOTE: MCP SDK import paths may differ by @modelcontextprotocol/sdk version;
 * adjust imports if your installed version differs.
 *
 * Tool-module convention (followed by src/tools/*):
 *   Each tool module exports a `register(server: McpServer, client:
 *   ApifyClient)` function that registers exactly one tool on the provided
 *   server instance. This file imports those `register` functions and invokes
 *   each one.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import type { ApifyClient } from "./apify-client.js";
import { logger } from "./logger.js";

import { register as registerSearchActors } from "./tools/apify-search-actors.js";
import { register as registerGetActor } from "./tools/apify-get-actor.js";
import { register as registerRunActor } from "./tools/apify-run-actor.js";
import { register as registerStartActor } from "./tools/apify-start-actor.js";
import { register as registerGetRun } from "./tools/apify-get-run.js";
import { register as registerGetDatasetItems } from "./tools/apify-get-dataset-items.js";
import { register as registerListRuns } from "./tools/apify-list-runs.js";
import { register as registerRequest } from "./tools/apify-request.js";

export const SERVER_NAME = "apify-mcp";
export const SERVER_VERSION = "1.0.0";

/**
 * Create and configure an {@link McpServer} with all Apify tools
 * registered against the supplied client.
 */
export function createServer(client: ApifyClient): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Each register() attaches one tool to the server.
  registerSearchActors(server, client);
  registerGetActor(server, client);
  registerRunActor(server, client);
  registerStartActor(server, client);
  registerGetRun(server, client);
  registerGetDatasetItems(server, client);
  registerListRuns(server, client);
  registerRequest(server, client);

  logger.info("tools registered", {
    server: SERVER_NAME,
    version: SERVER_VERSION,
    tools: [
      "apify_search_actors",
      "apify_get_actor",
      "apify_run_actor",
      "apify_start_actor",
      "apify_get_run",
      "apify_get_dataset_items",
      "apify_list_runs",
      "apify_request",
    ],
  });

  return server;
}
