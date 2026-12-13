import { describe, expect, it } from "vitest";
import { DISHES } from "./dishes";
import { matchesSearch } from "./search";

const found = (query: string) => DISHES.filter((d) => matchesSearch(d, query)).map((d) => d.id);

describe("matchesSearch", () => {
  it("matches every dish when the search is empty or only punctuation", () => {
    expect(found("")).toHaveLength(DISHES.length);
    expect(found("  !? ")).toHaveLength(DISHES.length);
  });

  it("matches dish names and ingredients, ignoring case and plurals", () => {
    expect(found("CARBONARA")).toEqual(["carbonara"]);
    expect(found("chicken")).toEqual(expect.arrayContaining(["chicken-stir-fry", "chicken-curry"]));
    expect(found("tinned tomatoes")).toEqual(expect.arrayContaining(["bolognese", "tomato-pasta"]));
    expect(found("pest")).toContain("pesto-pasta");
  });

  it("needs every word typed", () => {
    expect(found("chicken coconut")).toEqual(expect.arrayContaining(["chicken-curry", "green-curry"]));
    expect(found("chicken peanut")).toEqual(["satay"]);
    expect(found("chicken pesto")).toEqual([]);
  });
});
