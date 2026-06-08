/**
 * Typed HTTP client for the Apify API (v2).
 *
 * Wraps the documented v2 endpoints using the global `fetch`. Each request is
 * wrapped with a timeout and a retry policy. Non-2xx responses (or bodies
 * carrying an `error` object) are converted into typed errors via
 * `mapHttpError`.
 *
 * Auth model (important): Apify authenticates via an `Authorization: Bearer
 * <token>` HEADER (token prefixed `apify_api_`). Reads use GET; running Actors
 * and other actions use POST. Most responses wrap their payload in a top-level
 * `{ data: ... }` envelope; dataset item endpoints return raw arrays.
 *
 * Error semantics: Apify returns errors as `{"error":{"type","message"}}` with
 * a non-2xx status. We check `!response.ok` first; we ALSO treat a 2xx body
 * carrying a top-level `error` object as an error (defensive).
 */

import type { Config } from "./config.js";
import {
  mapHttpError,
  ApifyTimeoutError,
  ApifyError,
} from "./errors.js";
import { logger } from "./logger.js";
import { withTimeout } from "./utils/timeout.js";
import { withRetry } from "./utils/retry.js";

/* -------------------------------------------------------------------------- */
/* Request/response types                                                      */
/* -------------------------------------------------------------------------- */

/** A JSON request body. Kept broad since the tool layer validates shapes. */
export type JsonBody = Record<string, unknown>;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface GenericRequestParams {
  /** HTTP method (defaults to GET). */
  method?: HttpMethod;
  /** Endpoint path after the base URL, e.g. "/pages/{id}" or "/search". */
  path: string;
  /** JSON request body (POST/PATCH only). */
  body?: JsonBody;
}

/**
 * Apify responses are JSON objects (or, for listings, an object whose
 * `data` field is an array). We keep response types broad (`unknown`) and pass
 * results through untouched, since the tool layer serializes them verbatim for
 * the agent.
 */
export type ApifyRecord = Record<string, unknown>;

/* -------------------------------------------------------------------------- */
/* Client                                                                      */
/* -------------------------------------------------------------------------- */

export class ApifyClient {
  private readonly cfg: Config;

  constructor(cfg: Config) {
    this.cfg = cfg;
  }

  /**
   * Normalize an Actor id: the API uses the `username~actor-name` form, so a
   * `username/actor-name` is converted to `username~actor-name`. A bare
   * 17-char actor id is left as-is.
   */
  private actorId(id: string): string {
    return encodeURIComponent(id.replace("/", "~"));
  }

  /** Search the public Actor store: GET /store?search=... */
  searchActors(query: Record<string, string | number | undefined>): Promise<unknown> {
    return this.request<unknown>("GET", "/store", undefined, query);
  }

  /** Get an Actor's details (incl. input schema): GET /acts/{actorId}. */
  getActor(actorId: string): Promise<unknown> {
    return this.request<unknown>("GET", `/acts/${this.actorId(actorId)}`);
  }

  /**
   * Run an Actor SYNCHRONOUSLY and return its dataset items:
   * POST /acts/{actorId}/run-sync-get-dataset-items. `input` is the Actor input
   * JSON; `query` carries run options (timeout, memory, maxItems, format...).
   */
  runActorSync(
    actorId: string,
    input: JsonBody,
    query?: Record<string, string | number | undefined>,
  ): Promise<unknown> {
    return this.request<unknown>(
      "POST",
      `/acts/${this.actorId(actorId)}/run-sync-get-dataset-items`,
      input,
      query,
    );
  }

  /** Start an Actor run ASYNCHRONOUSLY: POST /acts/{actorId}/runs. */
  startActor(
    actorId: string,
    input: JsonBody,
    query?: Record<string, string | number | undefined>,
  ): Promise<unknown> {
    return this.request<unknown>(
      "POST",
      `/acts/${this.actorId(actorId)}/runs`,
      input,
      query,
    );
  }

  /** Get a run's status & metadata: GET /actor-runs/{runId}. */
  getRun(runId: string): Promise<unknown> {
    return this.request<unknown>("GET", `/actor-runs/${encodeURIComponent(runId)}`);
  }

  /** List recent runs across the account: GET /actor-runs?... */
  listRuns(query?: Record<string, string | number | undefined>): Promise<unknown> {
    return this.request<unknown>("GET", "/actor-runs", undefined, query);
  }

  /** Fetch items from a dataset: GET /datasets/{datasetId}/items?... */
  getDatasetItems(
    datasetId: string,
    query?: Record<string, string | number | undefined>,
  ): Promise<unknown> {
    return this.request<unknown>(
      "GET",
      `/datasets/${encodeURIComponent(datasetId)}/items`,
      undefined,
      query,
    );
  }

  /**
   * Generic passthrough to ANY Apify v2 endpoint not covered by a dedicated
   * method (e.g. /users/me, /key-value-stores/{id}/records/{key},
   * /actor-tasks, /webhooks, /schedules, /actor-runs/{id}/abort). `path` is the
   * segment after the base URL, including its leading slash. Defaults to GET.
   */
  requestEndpoint(p: GenericRequestParams): Promise<unknown> {
    const method = p.method ?? "GET";
    const path = p.path.startsWith("/") ? p.path : `/${p.path}`;
    return this.request<unknown>(method, path, p.body);
  }

  /* ----------------------------- internals ------------------------------- */

  private buildHeaders(method: HttpMethod): Record<string, string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.cfg.apiKey}`,
      Accept: "application/json",
    };
    if (method === "POST" || method === "PUT" || method === "PATCH") {
      headers["Content-Type"] = "application/json";
    }
    return headers;
  }

  private async request<T>(
    method: HttpMethod,
    path: string,
    body?: JsonBody,
    query?: Record<string, string | number | undefined>,
  ): Promise<T> {
    let url = `${this.cfg.baseUrl}${path}`;
    if (query) {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined) qs.set(k, String(v));
      }
      const s = qs.toString();
      if (s) url += (url.includes("?") ? "&" : "?") + s;
    }
    const headers = this.buildHeaders(method);
    const serializedBody =
      (method === "POST" || method === "PUT" || method === "PATCH") &&
      body !== undefined
        ? JSON.stringify(body)
        : undefined;

    return withRetry(
      async () => {
        logger.debug("apify request", { method, path });

        let response: Response;
        try {
          response = await withTimeout(
            `apify ${method} ${path}`,
            this.cfg.timeoutMs,
            (signal) =>
              fetch(url, {
                method,
                signal,
                headers,
                ...(serializedBody !== undefined ? { body: serializedBody } : {}),
              }),
          );
        } catch (err) {
          if (err instanceof ApifyError) {
            throw err;
          }
          // AbortError from the timeout helper, or a network failure.
          if (err instanceof Error && err.name === "AbortError") {
            throw new ApifyTimeoutError(
              `Request to ${path} timed out after ${this.cfg.timeoutMs}ms.`,
              { cause: err },
            );
          }
          throw new ApifyError(
            `Network error contacting Apify ${path}: ${
              err instanceof Error ? err.message : String(err)
            }`,
            "network_error",
            { cause: err },
          );
        }

        const parsed = await this.parseBody(response);

        // 1) Non-2xx → map to a typed HTTP error.
        if (!response.ok) {
          throw mapHttpError(response.status, parsed);
        }

        // 2) Error-in-200: a body carrying `object:"error"` (or a top-level
        //    `error` field). Defensive — Apify normally signals errors via
        //    HTTP status, but this guards against error payloads returned 200.
        if (
          parsed &&
          typeof parsed === "object" &&
          !Array.isArray(parsed) &&
          ((parsed as Record<string, unknown>).object === "error" ||
            (parsed as Record<string, unknown>).error)
        ) {
          throw mapHttpError(response.status, parsed);
        }

        logger.debug("apify response", {
          method,
          path,
          status: response.status,
        });
        return parsed as T;
      },
      {
        maxRetries: this.cfg.maxRetries,
        isRetryable: (err) =>
          err instanceof ApifyError &&
          (err.code === "rate_limit_error" ||
            err.code === "server_error" ||
            err.code === "timeout_error" ||
            err.code === "network_error"),
      },
    );
  }

  private async parseBody(response: Response): Promise<unknown> {
    const text = await response.text();
    if (text.length === 0) {
      return undefined;
    }
    try {
      return JSON.parse(text);
    } catch {
      // Non-JSON body (rare); surface the raw text so error mapping can use it.
      return text;
    }
  }
}
