// registerTool signature may vary by SDK version; adjust if needed.
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ApifyClient } from "../apify-client.js";
import {
  getDatasetItemsInputSchema,
  getDatasetItemsInputRawShape,
} from "../schemas/get-dataset-items.schema.js";
import { validateInput } from "../utils/validation.js";
import { toToolContent } from "../utils/format.js";
import { toToolError } from "../errors.js";

const DESCRIPTION = [
  "Fetch items from a dataset (GET /datasets/{datasetId}/items).",
  "Provide `datasetId` (e.g. a run's defaultDatasetId) plus optional `offset`, `limit`,",
  "`fields` (comma-separated to trim each row), `clean`, `format`. Returns the scraped rows.",
  "READ-ONLY (free).",
].join(" ");

export async function handleGetDatasetItems(client: ApifyClient, args: unknown) {
  try {
    const params = validateInput(
      getDatasetItemsInputSchema,
      args,
      "apify_get_dataset_items",
    );
    const query: Record<string, string | number | undefined> = {
      offset: params.offset,
      limit: params.limit,
      fields: params.fields,
      clean: params.clean === undefined ? undefined : String(params.clean),
      format: params.format,
    };
    const result = await client.getDatasetItems(params.datasetId, query);
    return toToolContent(result, `dataset ${params.datasetId}`);
  } catch (err) {
    return toToolError(err);
  }
}

export function register(server: McpServer, client: ApifyClient): void {
  server.registerTool(
    "apify_get_dataset_items",
    {
      description: DESCRIPTION,
      inputSchema: getDatasetItemsInputRawShape,
    },
    (args: unknown) => handleGetDatasetItems(client, args),
  );
}
