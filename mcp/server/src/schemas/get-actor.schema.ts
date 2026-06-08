import { z } from "zod";

/**
 * Input schema for retrieving an Actor's details (GET /acts/{actorId}).
 * Returns the Actor object including its default run options and a reference to
 * its input schema — read this before running to build a valid `input`.
 */
export const getActorInputSchema = z.object({
  actorId: z
    .string()
    .min(1, "actorId is required")
    .describe(
      "Actor id in 'username/actor-name' or 'username~actor-name' form (e.g. 'apify/instagram-scraper'), or the 17-char Actor id.",
    ),
});

export type GetActorInput = z.infer<typeof getActorInputSchema>;
export const getActorInputRawShape = getActorInputSchema.shape;
