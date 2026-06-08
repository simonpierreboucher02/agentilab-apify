import { z } from "zod";

/**
 * Input schema for fetching items from a dataset
 * (GET /datasets/{datasetId}/items). Use a run's `defaultDatasetId` to read its
 * scraped results, with pagination and field selection.
 */
export const getDatasetItemsInputSchema = z.object({
  datasetId: z
    .string()
    .min(1, "datasetId is required")
    .describe("The dataset id (e.g. a run's defaultDatasetId)."),
  offset: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Index of the first item to return. Optional."),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .default(100)
    .describe("Max number of items to return. Defaults to 100."),
  fields: z
    .string()
    .optional()
    .describe("Comma-separated list of fields to keep in each item, e.g. 'url,title,price'. Optional."),
  clean: z
    .boolean()
    .optional()
    .describe("Return only non-empty items without hidden/metadata fields. Optional."),
  format: z
    .enum(["json", "csv", "xlsx", "html", "xml", "rss"])
    .optional()
    .describe("Output format (default json). Optional."),
});

export type GetDatasetItemsInput = z.infer<typeof getDatasetItemsInputSchema>;
export const getDatasetItemsInputRawShape = getDatasetItemsInputSchema.shape;
