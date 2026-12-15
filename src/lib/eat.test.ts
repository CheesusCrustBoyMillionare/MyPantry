import { describe, expect, it } from "vitest";
import { cookAgain } from "./cooking";
import { DISHES } from "./dishes";
import { stockFrom } from "./planner";
import { keepsFor, needsUsingSoon, useItUpFirst, useSoonIngredients } from "./useitup";
import { today, weekShopping } from "./week";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 15, 12);
const dish = (id: string) => DISHES.find((d) => d.id === id)!;

describe("use it up", () => {
  it("flags fresh food kept past its usual life, and anything marked by hand", () => {
    expect(needsUsingSoon({ name: "Chicken breasts", location: "Fridge", added: NOW - 3 * DAY }, NOW)).toBe(true);
    expect(needsUsingSoon({ name: "Chicken breasts", location: "Fridge", added: NOW - 1 * DAY }, NOW)).toBe(false);
    expect(needsUsingSoon({ name: "Chicken breasts", location: "Freezer", added: NOW - 30 * DAY }, NOW)).toBe(false);
    expect(needsUsingSoon({ name: "Spaghetti", location: "Cupboard", added: NOW - 300 * DAY }, NOW)).toBe(false);
    expect(needsUsingSoon({ name: "Onions", location: "Cupboard", added: NOW - 10 * DAY }, NOW)).toBe(false);
    expect(needsUsingSoon({ name: "Spinach", location: "Fridge", added: NOW - 6 * DAY }, NOW)).toBe(true);
    expect(needsUsingSoon({ name: "Spaghetti", location: "Cupboard", useSoon: true }, NOW)).toBe(true);
    expect(needsUsingSoon({ name: "Milk", location: "Fridge" }, NOW)).toBe(false);
  });

  it("knows how long things keep", () => {
    expect(keepsFor("chicken-breast")).toBe(2);
    expect(keepsFor("cheddar")).toBe(21);
    expect(keepsFor("egg")).toBe(21);
    expect(keepsFor("spaghetti")).toBeNull();
  });

  it("puts dishes that use up food first, keeping the order otherwise", () => {
    const soon = useSoonIngredients([{ name: "Chicken thighs", location: "Fridge", added: NOW - 5 * DAY }], NOW);
    expect(soon.has("chicken")).toBe(true);
    const options = ["omelette", "bolognese", "chicken-curry"].filter((id) => DISHES.some((d) => d.id === id)).map((id) => ({ dish: dish(id) }));
    const sorted = useItUpFirst(options, soon).map((o) => o.dish.id);
    expect(sorted[0]).toBe(options.find((o) => o.dish.needs.includes("chicken"))?.dish.id ?? sorted[0]);
    expect(useItUpFirst(options, new Set())).toBe(options);
  });
});

describe("plan the week", () => {
  it("knows today's day, Monday first", () => {
    expect(today(new Date(2026, 11, 14))).toBe("mon");
    expect(today(new Date(2026, 11, 20))).toBe("sun");
  });

  it("adds up what the planned dishes still need", () => {
    const items = weekShopping([dish("bolognese"), dish("tomato-pasta")], stockFrom(["Garlic", "Olive oil"]), 2);
    const byId = Object.fromEntries(items.map((i) => [i.ingredientId, i]));
    expect(byId.pasta).toEqual({ ingredientId: "pasta", quantity: "400 g", forDishes: ["bolognese", "tomato-pasta"] });
    expect(byId["minced-beef"].quantity).toBe("250 g");
    expect(byId.garlic).toBeUndefined();
  });
});

describe("cook again", () => {
  it("lists liked dishes once each, most recently cooked first", () => {
    const cooked = [
      { dish: "a", at: 3 },
      { dish: "b", at: 5 },
      { dish: "a", at: 9 },
      { dish: "c", at: 7 },
    ];
    expect(cookAgain(cooked, (id) => id !== "c")).toEqual([
      { dish: "a", at: 9 },
      { dish: "b", at: 5 },
    ]);
  });
});
