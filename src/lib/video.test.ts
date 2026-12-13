import { describe, expect, it } from "vitest";
import { videoSearchUrl } from "./video";

describe("videoSearchUrl", () => {
  it("searches YouTube for the dish, with the name safely encoded", () => {
    expect(videoSearchUrl({ name: "Shepherd's pie" })).toBe("https://www.youtube.com/results?search_query=how%20to%20make%20Shepherd's%20pie%20recipe");
    expect(videoSearchUrl({ name: "Mac & cheese" })).toContain("Mac%20%26%20cheese");
  });
});
