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

  it("matches cuisines and kinds of meal", () => {
    const of = (ids: string[]) => ids.map((id) => DISHES.find((d) => d.id === id)!);
    expect(of(found("Mexican")).every((d) => d.cuisine === "Mexican")).toBe(true);
    expect(found("mexican")).toEqual(expect.arrayContaining(["tacos", "burritos", "guacamole"]));
    expect(of(found("british")).every((d) => d.cuisine === "British")).toBe(true);
    expect(found("Indian")).toEqual(expect.arrayContaining(["dal", "butter-chicken", "onion-bhajis"]));
    expect(found("middle eastern")).toContain("falafel-wraps");
    expect(of(found("dessert")).every((d) => d.kind === "Dessert")).toBe(true);
    expect(found("indian chicken")).toEqual(expect.arrayContaining(["chicken-curry", "butter-chicken", "chicken-tikka"]));
    expect(found("indian chicken")).not.toContain("dal");
  });

  it("needs every word typed", () => {
    expect(found("chicken coconut")).toEqual(expect.arrayContaining(["chicken-curry", "green-curry"]));
    expect(found("chicken peanut")).toContain("satay");
    // Every dish found has both words somewhere, so the same dishes turn up for each word alone.
    expect(found("chicken peanut").every((id) => found("chicken").includes(id) && found("peanut").includes(id))).toBe(true);
    expect(found("sardines chocolate")).toEqual([]);
  });
});
