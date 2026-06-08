import { z } from "zod";

/**
 * Input schema for running an Actor SYNCHRONOUSLY and returning its dataset
 * items (POST /acts/{actorId}/run-sync-get-dataset-items). The call blocks
 * until the run finishes (or the timeout elapses) and returns the scraped rows.
 */
export const runActorInputSchema = z.object({
  actorId: z
    .string()
    .min(1, "actorId is required")
    .describe("Actor id, e.g. 'apify/instagram-hashtag-scraper'."),
  input: z
    .record(z.unknown())
    .default({})
    .describe(
      "The Actor input JSON (matches the Actor's input schema), e.g. { hashtags:['apify'], resultsLimit:10 }.",
    ),
  timeout: z.coerce
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Run timeout in SECONDS. Keep modest for sync runs (the HTTP call blocks this long). Optional."),
  memory: z.coerce
    .number()
    .int()
    .optional()
    .describe("Memory limit in MB for the run (e.g. 256, 1024, 4096). Optional."),
  maxItems: z.coerce
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Cap the number of dataset items returned. Optional."),
  format: z
    .enum(["json", "csv", "xlsx", "html", "xml", "rss"])
    .optional()
    .describe("Output format for the items (default json). Optional."),
});

export type RunActorInput = z.infer<typeof runActorInputSchema>;
export const runActorInputRawShape = runActorInputSchema.shape;
