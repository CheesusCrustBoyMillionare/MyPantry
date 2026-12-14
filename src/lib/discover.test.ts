import { describe, expect, it } from "vitest";
import { nextSet, SET_SIZE, similarity } from "./discover";
import { DISHES, type Dish } from "./dishes";

const dish = (id: string) => DISHES.find((d) => d.id === id)!;
const dishesOf = (ids: string[]) => ids.map(dish);

describe("similarity", () => {
  it("rates dishes of the same cuisine and kind as closer than unrelated ones", () => {
    expect(similarity(dish("arrabbiata"), dish("tomato-pasta"))).toBeGreaterThan(similarity(dish("arrabbiata"), dish("brownies")));
    expect(similarity(dish("green-curry"), dish("tom-kha"))).toBeGreaterThan(similarity(dish("green-curry"), dish("full-english")));
  });
});

describe("nextSet", () => {
  it("starts with a broad mix when nothing is liked yet", () => {
    const set = dishesOf(nextSet({ prefs: {} }).map((p) => p.id));
    expect(set).toHaveLength(SET_SIZE);
    expect(new Set(set.map((d) => d.kind)).size).toBe(SET_SIZE);
    expect(new Set(set.map((d) => d.cuisine)).size).toBeGreaterThanOrEqual(SET_SIZE - 1);
  });

  it("never repeats a dish within a set, and skips rated and already-shown dishes", () => {
    const first = nextSet({ prefs: {}, seed: 7 }).map((p) => p.id);
    const prefs = { [first[0]]: "like", [first[1]]: "dislike" } as const;
    const second = nextSet({ prefs, seen: new Set(first), seed: 7 }).map((p) => p.id);
    expect(new Set(second).size).toBe(second.length);
    expect(second.filter((id) => first.includes(id))).toEqual([]);
  });

  it("leans towards dishes like the ones liked, and says which like each came from", () => {
    const prefs = { "chicken-curry": "like", "chickpea-curry": "like", "butter-chicken": "like" } as const;
    const set = nextSet({ prefs, seed: 3 });
    const forLikes = set.filter((p) => p.because);
    expect(forLikes.length).toBe(SET_SIZE - 2);
    expect(forLikes.every((p) => Object.keys(prefs).includes(p.because!))).toBe(true);
    // The closest matches come first: other Indian dishes and curries.
    const top = dishesOf(forLikes.slice(0, 4).map((p) => p.id));
    expect(top.every((d) => d.cuisine === "Indian" || d.kind === "Curry & stew")).toBe(true);
    // A few wildcards keep the set from being all curry.
    expect(set.some((p) => p.different)).toBe(true);
  });

  it("pushes dishes like a dislike further down", () => {
    // Look through the first few sets, so the answer does not depend on how many dishes there are.
    const rank = (prefs: Record<string, "like" | "dislike">) => {
      const ids: string[] = [];
      for (let i = 0; i < 5; i++) ids.push(...nextSet({ prefs, seed: 3, exclude: new Set(ids) }).map((p) => p.id));
      return ids.includes("chilli") ? ids.indexOf("chilli") : Infinity;
    };
    expect(rank({ tacos: "like", "bean-chilli": "dislike" })).toBeGreaterThan(rank({ tacos: "like" }));
  });

  it("puts dishes this kitchen can cook first", () => {
    const noOven = (d: Dish) => !["Roast & bake", "Dessert"].includes(d.kind);
    const set = dishesOf(nextSet({ prefs: {}, canMake: noOven }).map((p) => p.id));
    expect(set.every(noOven)).toBe(true);
  });

  it("brings back unrated dishes once every dish has been shown, and stops when all are rated", () => {
    const all = new Set(DISHES.map((d) => d.id));
    expect(nextSet({ prefs: {}, seen: all })).toHaveLength(SET_SIZE);
    const everything = Object.fromEntries(DISHES.map((d) => [d.id, "like" as const]));
    expect(nextSet({ prefs: everything })).toEqual([]);
  });

  it("never picks a dish that is excluded, even once every dish has been seen", () => {
    const onScreen = new Set(DISHES.slice(0, 30).map((d) => d.id));
    const all = new Set(DISHES.map((d) => d.id));
    const ids = nextSet({ prefs: {}, seen: all, exclude: onScreen }).map((p) => p.id);
    expect(ids).toHaveLength(SET_SIZE);
    expect(ids.filter((id) => onScreen.has(id))).toEqual([]);
  });

  it("is repeatable for the same seed", () => {
    expect(nextSet({ prefs: {}, seed: 42 })).toEqual(nextSet({ prefs: {}, seed: 42 }));
  });
});
