import { describe, expect, it } from "vitest";

import { searchActorsInputSchema } from "../src/schemas/search-actors.schema.js";
import { getActorInputSchema } from "../src/schemas/get-actor.schema.js";
import { runActorInputSchema } from "../src/schemas/run-actor.schema.js";
import { startActorInputSchema } from "../src/schemas/start-actor.schema.js";
import { getRunInputSchema } from "../src/schemas/get-run.schema.js";
import { getDatasetItemsInputSchema } from "../src/schemas/get-dataset-items.schema.js";
import { listRunsInputSchema } from "../src/schemas/list-runs.schema.js";
import { requestInputSchema } from "../src/schemas/request.schema.js";

describe("searchActorsInputSchema", () => {
  it("defaults limit to 10 and accepts a search", () => {
    expect(searchActorsInputSchema.parse({ search: "instagram" }).limit).toBe(10);
  });
  it("accepts an empty object (browse)", () => {
    expect(searchActorsInputSchema.safeParse({}).success).toBe(true);
  });
});

describe("getActorInputSchema", () => {
  it("requires actorId", () => {
    expect(getActorInputSchema.parse({ actorId: "apify/x" }).actorId).toBe("apify/x");
    expect(getActorInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("runActorInputSchema", () => {
  it("requires actorId and defaults input to {}", () => {
    const p = runActorInputSchema.parse({ actorId: "apify/x" });
    expect(p.input).toEqual({});
  });
  it("fails without actorId", () => {
    expect(runActorInputSchema.safeParse({ input: {} }).success).toBe(false);
  });
  it("rejects a bad format", () => {
    expect(
      runActorInputSchema.safeParse({ actorId: "a/b", format: "yaml" }).success,
    ).toBe(false);
  });
});

describe("startActorInputSchema", () => {
  it("requires actorId", () => {
    expect(startActorInputSchema.safeParse({ actorId: "a/b" }).success).toBe(true);
    expect(startActorInputSchema.safeParse({}).success).toBe(false);
  });
  it("caps waitForFinish at 60", () => {
    expect(startActorInputSchema.safeParse({ actorId: "a/b", waitForFinish: 120 }).success).toBe(false);
  });
});

describe("getRunInputSchema", () => {
  it("requires runId", () => {
    expect(getRunInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("getDatasetItemsInputSchema", () => {
  it("requires datasetId and defaults limit to 100", () => {
    expect(getDatasetItemsInputSchema.parse({ datasetId: "ds1" }).limit).toBe(100);
    expect(getDatasetItemsInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("listRunsInputSchema", () => {
  it("defaults limit/desc and accepts a status", () => {
    const p = listRunsInputSchema.parse({});
    expect(p.limit).toBe(10);
    expect(p.desc).toBe(true);
    expect(listRunsInputSchema.safeParse({ status: "SUCCEEDED" }).success).toBe(true);
  });
});

describe("requestInputSchema", () => {
  it("defaults method to GET and allows '~' in path", () => {
    expect(requestInputSchema.parse({ path: "/users/me" }).method).toBe("GET");
    expect(requestInputSchema.safeParse({ path: "/acts/apify~instagram-scraper" }).success).toBe(true);
  });
  it("requires the path to start with '/'", () => {
    expect(requestInputSchema.safeParse({ path: "users/me" }).success).toBe(false);
  });
});
