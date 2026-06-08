import { z } from "zod";

/**
 * Input schema for searching the public Apify Actor store (GET /store).
 * Returns Actors matching `search` with their `username/name`, stats, and
 * pricing — pick an Actor's id to run with apify_run_actor.
 */
export const searchActorsInputSchema = z.object({
  search: z
    .string()
    .optional()
    .describe("Full-text query, e.g. 'instagram', 'google maps', 'amazon reviews'. Omit to browse."),
  category: z
    .string()
    .optional()
    .describe("Filter by store category, e.g. 'ECOMMERCE', 'SOCIAL_MEDIA'. Optional."),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .describe("Max number of Actors to return (1-100). Defaults to 10."),
  offset: z.coerce
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Pagination offset. Optional."),
  sortBy: z
    .enum(["relevance", "popularity", "newest", "lastUpdate"])
    .optional()
    .describe("Sort order for results. Optional."),
});

export type SearchActorsInput = z.infer<typeof searchActorsInputSchema>;
export const searchActorsInputRawShape = searchActorsInputSchema.shape;
