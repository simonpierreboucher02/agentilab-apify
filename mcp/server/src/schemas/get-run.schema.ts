import { z } from "zod";

/**
 * Input schema for retrieving a run's status & metadata
 * (GET /actor-runs/{runId}). Returns status (READY/RUNNING/SUCCEEDED/FAILED/
 * ABORTED/TIMED-OUT), timestamps, stats, and the `defaultDatasetId` to fetch
 * results from with apify_get_dataset_items.
 */
export const getRunInputSchema = z.object({
  runId: z
    .string()
    .min(1, "runId is required")
    .describe("The run id returned by apify_start_actor (or seen in apify_list_runs)."),
});

export type GetRunInput = z.infer<typeof getRunInputSchema>;
export const getRunInputRawShape = getRunInputSchema.shape;
