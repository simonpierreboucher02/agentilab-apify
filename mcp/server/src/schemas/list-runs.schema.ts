import { z } from "zod";

/**
 * Input schema for listing recent runs across the account
 * (GET /actor-runs). Useful to find a recent run's id and dataset.
 */
export const listRunsInputSchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .describe("Max number of runs to return (1-100). Defaults to 10."),
  offset: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Pagination offset. Optional."),
  desc: z
    .boolean()
    .default(true)
    .describe("Sort newest-first when true (default). Optional."),
  status: z
    .enum(["READY", "RUNNING", "SUCCEEDED", "FAILED", "ABORTING", "ABORTED", "TIMING-OUT", "TIMED-OUT"])
    .optional()
    .describe("Filter runs by status. Optional."),
});

export type ListRunsInput = z.infer<typeof listRunsInputSchema>;
export const listRunsInputRawShape = listRunsInputSchema.shape;
