import { beforeEach, describe, expect, it, vi } from "vitest";

import { browserFetch } from "./http";
import { getFeed } from "./reco";

vi.mock("./http", () => ({ browserFetch: vi.fn() }));

const fetchMock = vi.mocked(browserFetch);

describe("getFeed", () => {
  beforeEach(() => {
    fetchMock.mockReset().mockResolvedValue([]);
  });

  it("asks for the mixed feed by default", async () => {
    await getFeed();
    expect(fetchMock.mock.calls[0][0]).toBe("/v1/reco/feed");
  });

  it("sends no filter for all, so it shares the default feed", async () => {
    await getFeed({ media: "all" });
    expect(fetchMock.mock.calls[0][0]).toBe("/v1/reco/feed");
  });

  it("narrows the feed to films or to shows", async () => {
    await getFeed({ media: "movie" });
    await getFeed({ media: "tv" });
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      "/v1/reco/feed?media=movie",
      "/v1/reco/feed?media=tv",
    ]);
  });

  it("ranks the feed for a mood, with or without a media filter", async () => {
    await getFeed({ mood: "light" });
    await getFeed({ media: "movie", mood: "short" });
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual([
      "/v1/reco/feed?mood=light",
      "/v1/reco/feed?media=movie&mood=short",
    ]);
  });

  it("sends no mood for any, so it shares the default feed", async () => {
    await getFeed({ media: "all", mood: "any" });
    expect(fetchMock.mock.calls[0][0]).toBe("/v1/reco/feed");
  });
});
