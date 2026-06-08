/**
 * Barrel module for all Apify MCP tools.
 *
 * Each tool module exports:
 *   - `handle<Name>(client, args)` — a pure, testable handler that validates
 *     input, calls the Apify client, and returns MCP tool content (or a
 *     redacted `toToolError` result on failure).
 *   - `register(server, client)` — binds the tool onto an McpServer instance.
 *
 * Import the pure handlers from here for unit testing, and the `register`
 * functions (via ./server.ts) when assembling the live server.
 */

export {
  handleSearchActors,
  register as registerSearchActors,
} from "./tools/apify-search-actors.js";
export {
  handleGetActor,
  register as registerGetActor,
} from "./tools/apify-get-actor.js";
export {
  handleRunActor,
  register as registerRunActor,
} from "./tools/apify-run-actor.js";
export {
  handleStartActor,
  register as registerStartActor,
} from "./tools/apify-start-actor.js";
export {
  handleGetRun,
  register as registerGetRun,
} from "./tools/apify-get-run.js";
export {
  handleGetDatasetItems,
  register as registerGetDatasetItems,
} from "./tools/apify-get-dataset-items.js";
export {
  handleListRuns,
  register as registerListRuns,
} from "./tools/apify-list-runs.js";
export {
  handleRequest,
  register as registerRequest,
} from "./tools/apify-request.js";
