import { describe, expect, it, vi } from "vitest";

import {
  handleSearchActors,
  handleGetActor,
  handleRunActor,
  handleStartActor,
  handleGetRun,
  handleGetDatasetItems,
  handleListRuns,
  handleRequest,
} from "../src/tools.js";
import type { ApifyClient } from "../src/apify-client.js";

const TOKEN = "apify_api_TESTtoken0123456789ABCDEFghij";

const STORE = { data: { total: 1, items: [{ username: "apify", name: "instagram-scraper" }] } };
const ACTOR = { data: { id: "abc", name: "instagram-scraper", username: "apify" } };
const ITEMS = [{ url: "https://example.com", title: "x" }];
const RUN = { data: { id: "run1", status: "RUNNING", defaultDatasetId: "ds1" } };
const RUNS = { data: { total: 2, items: [{ id: "run1", status: "SUCCEEDED" }] } };

function mockClient(overrides: Partial<ApifyClient> = {}): ApifyClient {
  return {
    searchActors: vi.fn().mockResolvedValue(STORE),
    getActor: vi.fn().mockResolvedValue(ACTOR),
    runActorSync: vi.fn().mockResolvedValue(ITEMS),
    startActor: vi.fn().mockResolvedValue(RUN),
    getRun: vi.fn().mockResolvedValue({ data: { id: "run1", status: "SUCCEEDED" } }),
    getDatasetItems: vi.fn().mockResolvedValue(ITEMS),
    listRuns: vi.fn().mockResolvedValue(RUNS),
    requestEndpoint: vi.fn().mockResolvedValue({ data: { username: "me" } }),
    ...overrides,
  } as unknown as ApifyClient;
}

describe("handleSearchActors", () => {
  it("searches the store", async () => {
    const client = mockClient();
    const result = await handleSearchActors(client, { search: "instagram", limit: 5 });
    expect(result.isError).toBeFalsy();
    expect(client.searchActors).toHaveBeenCalledWith(
      expect.objectContaining({ search: "instagram", limit: 5 }),
    );
  });
  it("never leaks the token", async () => {
    const client = mockClient({
      searchActors: vi.fn().mockRejectedValue(new Error(`boom Bearer ${TOKEN}`)) as never,
    });
    const result = await handleSearchActors(client, {});
    expect(JSON.stringify(result)).not.toContain(TOKEN);
  });
});

describe("handleGetActor", () => {
  it("gets an actor", async () => {
    const client = mockClient();
    const result = await handleGetActor(client, { actorId: "apify/instagram-scraper" });
    expect(result.isError).toBeFalsy();
    expect(client.getActor).toHaveBeenCalledWith("apify/instagram-scraper");
  });
  it("requires actorId", async () => {
    const client = mockClient();
    const result = await handleGetActor(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.getActor).not.toHaveBeenCalled();
  });
});

describe("handleRunActor", () => {
  it("runs sync with input + run options as query", async () => {
    const client = mockClient();
    const result = await handleRunActor(client, {
      actorId: "apify/instagram-hashtag-scraper",
      input: { hashtags: ["apify"], resultsLimit: 1 },
      maxItems: 1,
      timeout: 60,
    });
    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("example.com");
    expect(client.runActorSync).toHaveBeenCalledWith(
      "apify/instagram-hashtag-scraper",
      { hashtags: ["apify"], resultsLimit: 1 },
      expect.objectContaining({ maxItems: 1, timeout: 60 }),
    );
  });
  it("requires actorId", async () => {
    const client = mockClient();
    const result = await handleRunActor(client, { input: {} } as never);
    expect(result.isError).toBe(true);
    expect(client.runActorSync).not.toHaveBeenCalled();
  });
});

describe("handleStartActor", () => {
  it("starts async and returns the run", async () => {
    const client = mockClient();
    const result = await handleStartActor(client, {
      actorId: "apify/google-search-scraper",
      input: { queries: "x" },
    });
    expect(result.isError).toBeFalsy();
    expect(result.content[0]?.text).toContain("RUNNING");
    expect(client.startActor).toHaveBeenCalledWith(
      "apify/google-search-scraper",
      { queries: "x" },
      expect.any(Object),
    );
  });
});

describe("handleGetRun / handleGetDatasetItems / handleListRuns", () => {
  it("gets a run by id", async () => {
    const client = mockClient();
    const result = await handleGetRun(client, { runId: "run1" });
    expect(result.isError).toBeFalsy();
    expect(client.getRun).toHaveBeenCalledWith("run1");
  });
  it("fetches dataset items with pagination", async () => {
    const client = mockClient();
    const result = await handleGetDatasetItems(client, { datasetId: "ds1", limit: 50 });
    expect(result.isError).toBeFalsy();
    expect(client.getDatasetItems).toHaveBeenCalledWith(
      "ds1",
      expect.objectContaining({ limit: 50 }),
    );
  });
  it("requires datasetId", async () => {
    const client = mockClient();
    const result = await handleGetDatasetItems(client, {} as never);
    expect(result.isError).toBe(true);
    expect(client.getDatasetItems).not.toHaveBeenCalled();
  });
  it("lists runs", async () => {
    const client = mockClient();
    const result = await handleListRuns(client, { limit: 5 });
    expect(result.isError).toBeFalsy();
    expect(client.listRuns).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 5, desc: "1" }),
    );
  });
});

describe("handleRequest", () => {
  it("forwards method/path", async () => {
    const client = mockClient();
    const result = await handleRequest(client, { method: "GET", path: "/users/me" });
    expect(result.isError).toBeFalsy();
    expect(client.requestEndpoint).toHaveBeenCalledWith(
      expect.objectContaining({ method: "GET", path: "/users/me" }),
    );
  });
  it("rejects a path without a leading slash", async () => {
    const client = mockClient();
    const result = await handleRequest(client, { path: "users/me" } as never);
    expect(result.isError).toBe(true);
    expect(client.requestEndpoint).not.toHaveBeenCalled();
  });
});
