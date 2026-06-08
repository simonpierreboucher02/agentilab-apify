import { z } from "zod";

// Allows the Apify '~' in resource ids (username~actor-name).
const PATH_RE = /^\/[A-Za-z0-9._/~?=&%-]*$/;

/**
 * Input schema for the generic Apify passthrough tool. Reaches ANY v2
 * endpoint. The path is validated to a safe shape (must start with "/", no
 * protocol or traversal) so only `${baseUrl}<path>` can be called.
 */
export const requestInputSchema = z.object({
  method: z
    .enum(["GET", "POST", "PUT", "PATCH", "DELETE"])
    .default("GET")
    .describe(
      "HTTP method: 'GET' (default) for reads, 'POST' to run/create, 'PUT' to update, 'DELETE' to remove.",
    ),
  path: z
    .string()
    .min(1, "path is required")
    .max(500)
    .refine((s) => PATH_RE.test(s), {
      message:
        "Invalid path. Must start with '/' and contain only URL-safe characters, e.g. '/users/me', '/actor-tasks', '/key-value-stores/{id}/records/{key}'.",
    })
    .describe(
      "Apify v2 endpoint path after the base URL, starting with '/'. Examples: '/users/me', '/actor-runs/{id}/abort' (POST), '/key-value-stores/{id}/records/{key}', '/actor-tasks', '/webhooks', '/schedules'.",
    ),
  body: z
    .record(z.unknown())
    .optional()
    .describe("JSON request body for POST/PUT/PATCH endpoints. Optional."),
});

export type RequestInput = z.infer<typeof requestInputSchema>;
export const requestInputRawShape = requestInputSchema.shape;
