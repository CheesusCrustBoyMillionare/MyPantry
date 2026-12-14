import { describe, expect, it } from "vitest";
import { DISHES, type Dish } from "./dishes";
import { isIngredientId, resolveIngredient } from "./ingredients";
import { planShopping, stockFrom, whatCanIMake } from "./planner";

const dish = (id: string, needs: string[], minutes = 10): Dish => ({ id, name: id, emoji: "", minutes, needs, method: "", cuisine: "British", kind: "Pasta" });

describe("catalog", () => {
  it("only references known ingredients, with unique dish ids", () => {
    for (const d of DISHES) for (const id of [...d.needs, ...(d.optional ?? [])]) expect(isIngredientId(id), `${d.id}: ${id}`).toBe(true);
    expect(new Set(DISHES.map((d) => d.id)).size).toBe(DISHES.length);
  });
});

describe("resolveIngredient", () => {
  it.each([
    ["Cherry Tomatoes", "tomato"],
    ["2 x Chopped tomatoes (400g)", "canned-tomatoes"],
    ["Coconut milk", "coconut-milk"],
    ["organic whole milk", "whole-milk"],
    ["Milk", "milk"],
    ["Extra virgin olive oil", "olive-oil"],
    ["Cooking oil", "oil"],
    ["Penne pasta", "penne"],
    ["free range eggs", "egg"],
    ["Spaghetti", "spaghetti"],
    ["Pasta", "pasta"],
    ["Potatoes", "potato"],
    ["red peppers", "bell-pepper"],
    ["Chicken stock cubes", "chicken-stock"],
    ["Stock cubes", "stock"],
    ["Arborio rice", "risotto-rice"],
  ])("%s -> %s", (text, id) => expect(resolveIngredient(text)).toBe(id));

  it("returns null for things it does not know", () => {
    expect(resolveIngredient("dishwasher tablets")).toBeNull();
    expect(resolveIngredient("  ")).toBeNull();
  });
});

describe("stockFrom", () => {
  it("counts a specific kind as its general ingredient too, but not the other way round", () => {
    const stock = stockFrom(["Penne", "Olive oil", "Rice"]);
    expect([...stock].sort()).toEqual(["oil", "olive-oil", "pasta", "penne", "rice"]);
    expect(stock.has("risotto-rice")).toBe(false);
  });
});

describe("whatCanIMake", () => {
  const dishes = [dish("a", ["egg"], 20), dish("b", ["egg", "bread"]), dish("c", ["egg"], 5), dish("d", ["egg"])];
  it("puts makeable dishes first, liked ahead of unrated, and hides dislikes", () => {
    const out = whatCanIMake(stockFrom(["eggs"]), { a: "like", d: "dislike" }, dishes);
    expect(out.map((o) => o.dish.id)).toEqual(["a", "c", "b"]);
    expect(out[2].missing).toEqual(["bread"]);
  });
});

describe("planShopping", () => {
  const dishes = [
    dish("toast", ["bread", "butter"]),
    dish("eggs-on-toast", ["bread", "butter", "egg"]),
    dish("feast", ["salmon", "potato", "lemon", "oil"]),
    dish("ignored", ["tuna"]),
  ];
  const prefs = { toast: "like", "eggs-on-toast": "like", feast: "like" } as const;

  it("only shops for liked dishes and skips what is in stock", () => {
    const plan = planShopping(stockFrom(["butter"]), prefs, Infinity, dishes);
    expect(plan.items.map((i) => i.ingredientId)).toEqual(["bread", "egg", "salmon", "potato", "lemon", "oil"]);
    expect(plan.unlocked.map((d) => d.id)).toEqual(["toast", "eggs-on-toast", "feast"]);
    expect(plan.items[0].forDishes).toEqual(["toast", "eggs-on-toast"]);
  });

  it("spends a small budget on the items that unlock the most dishes", () => {
    const plan = planShopping(stockFrom(["butter"]), prefs, 2, dishes);
    expect(plan.items.map((i) => i.ingredientId)).toEqual(["bread", "egg"]);
    expect(plan.leftOut.map((d) => d.id)).toEqual(["feast"]);
  });

  it("reports dishes that are already makeable and buys nothing for them", () => {
    const plan = planShopping(stockFrom(["bread", "butter", "eggs"]), prefs, 0, dishes);
    expect(plan.alreadyMakeable.map((d) => d.id)).toEqual(["toast", "eggs-on-toast"]);
    expect(plan.items).toEqual([]);
  });

  it("prefers one bigger purchase that unlocks several dishes over a cheap single", () => {
    const d = [dish("solo", ["tuna"]), dish("p1", ["pasta", "pesto"]), dish("p2", ["pasta", "pesto"]), dish("p3", ["pasta", "pesto"])];
    const plan = planShopping(new Set(), { solo: "like", p1: "like", p2: "like", p3: "like" }, 2, d);
    expect(plan.unlocked.map((x) => x.id)).toEqual(["p1", "p2", "p3"]);
  });
});
