import { z } from "zod";

/**
 * Input schema for starting an Actor run ASYNCHRONOUSLY (POST /acts/{actorId}/runs).
 * Returns immediately with the run object (status RUNNING) — poll it with
 * apify_get_run and fetch results from its dataset. Use this for long runs.
 */
export const startActorInputSchema = z.object({
  actorId: z
    .string()
    .min(1, "actorId is required")
    .describe("Actor id, e.g. 'apify/google-search-scraper'."),
  input: z
    .record(z.unknown())
    .default({})
    .describe("The Actor input JSON (matches the Actor's input schema)."),
  timeout: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Run timeout in SECONDS (0 = no limit). Optional."),
  memory: z.coerce
    .number()
    .int()
    .optional()
    .describe("Memory limit in MB for the run. Optional."),
  build: z
    .string()
    .optional()
    .describe("Actor build tag/version to run, e.g. 'latest'. Optional."),
  waitForFinish: z.coerce
    .number()
    .int()
    .min(0)
    .max(60)
    .optional()
    .describe("Seconds to wait (max 60) for the run to finish before returning. Optional."),
});

export type StartActorInput = z.infer<typeof startActorInputSchema>;
export const startActorInputRawShape = startActorInputSchema.shape;
