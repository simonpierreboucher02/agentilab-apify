import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApifyClient } from "../src/apify-client.js";
import {
  ApifyAuthError,
  ApifyError,
  ApifyRateLimitError,
  ApifyTimeoutError,
} from "../src/errors.js";
import { registerSecret } from "../src/utils/sanitize.js";

const API_KEY = "apify_api_TESTtoken0123456789ABCDEFghij";
const BASE_URL = "https://api.apify.com/v2";

const CONFIG = {
  apiKey: API_KEY,
  baseUrl: BASE_URL,
  timeoutMs: 50,
  maxRetries: 2,
} as const;

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("ApifyClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    registerSecret(API_KEY);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("searches the store via GET /store with a Bearer header and query", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { data: { items: [] } }));
    const client = new ApifyClient(CONFIG);
    await client.searchActors({ search: "instagram", limit: 5 });

    const u = new URL(String(fetchMock.mock.calls[0]?.[0]));
    expect(u.pathname).toBe("/v2/store");
    expect(u.searchParams.get("search")).toBe("instagram");
    expect(u.searchParams.get("limit")).toBe("5");
    const init = fetchMock.mock.calls[0]?.[1] as RequestInit;
    expect(init.method).toBe("GET");
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${API_KEY}`);
  });

  it("converts username/name to username~name for actor paths", async () => {
    fetchMock.mockImplementation(() => jsonResponse(200, { data: {} }));
    const client = new ApifyClient(CONFIG);

    await client.getActor("apify/instagram-scraper");
    expect(new URL(String(fetchMock.mock.calls[0]?.[0])).pathname).toBe(
      "/v2/acts/apify~instagram-scraper",
    );

    await client.runActorSync("apify/x", { a: 1 }, { maxItems: 3 });
    const u = new URL(String(fetchMock.mock.calls[1]?.[0]));
    expect(u.pathname).toBe("/v2/acts/apify~x/run-sync-get-dataset-items");
    expect(u.searchParams.get("maxItems")).toBe("3");
    const init = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ a: 1 });
  });

  it("routes run/dataset endpoints correctly", async () => {
    fetchMock.mockImplementation(() => jsonResponse(200, { data: {} }));
    const client = new ApifyClient(CONFIG);

    await client.getRun("run1");
    expect(new URL(String(fetchMock.mock.calls[0]?.[0])).pathname).toBe("/v2/actor-runs/run1");

    await client.getDatasetItems("ds1", { limit: 10 });
    expect(new URL(String(fetchMock.mock.calls[1]?.[0])).pathname).toBe("/v2/datasets/ds1/items");
  });

  it("maps HTTP 401 to ApifyAuthError, reads error.message, never leaks the token", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(401, { error: { type: "token-not-found", message: `bad token ${API_KEY}` } }),
    );
    const client = new ApifyClient(CONFIG);
    let captured: unknown;
    try {
      await client.getActor("apify/x");
    } catch (err) {
      captured = err;
    }
    expect(captured).toBeInstanceOf(ApifyAuthError);
    const serialized = JSON.stringify({
      message: (captured as Error).message,
      err: captured,
      details: (captured as ApifyError).details,
    });
    expect(serialized).not.toContain(API_KEY);
  });

  it("retries HTTP 429 and throws ApifyRateLimitError after maxRetries", async () => {
    const limited = () => jsonResponse(429, { error: { type: "rate-limit-exceeded", message: "slow down" } });
    fetchMock
      .mockResolvedValueOnce(limited())
      .mockResolvedValueOnce(limited())
      .mockResolvedValueOnce(limited());
    const client = new ApifyClient(CONFIG);
    await expect(client.searchActors({ search: "x" })).rejects.toBeInstanceOf(ApifyRateLimitError);
    expect(fetchMock).toHaveBeenCalledTimes(CONFIG.maxRetries + 1);
  });

  it("throws ApifyTimeoutError when the request aborts", async () => {
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      return new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const err = new Error("aborted");
          err.name = "AbortError";
          reject(err);
        });
      });
    });
    const client = new ApifyClient({ ...CONFIG, maxRetries: 0 });
    await expect(client.getActor("apify/x")).rejects.toBeInstanceOf(ApifyTimeoutError);
  });
});
