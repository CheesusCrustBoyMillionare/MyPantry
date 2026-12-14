import { describe, expect, it } from "vitest";
import { avoidedIngredients, dietDishes, suitsDiet } from "./diet";
import { DISHES } from "./dishes";

const dish = (id: string) => DISHES.find((d) => d.id === id)!;
const diet = (d: Partial<Parameters<typeof suitsDiet>[1] & object>) => ({ allergies: [], avoid: [], ...d });

describe("diet", () => {
  it("keeps every dish when nothing is avoided", () => {
    expect(dietDishes(undefined)).toHaveLength(DISHES.length);
    expect(dietDishes(diet({}))).toHaveLength(DISHES.length);
  });

  it("vegetarian hides meat and fish dishes, including ones with fish sauce", () => {
    const v = diet({ style: "vegetarian" });
    expect(suitsDiet(dish("bolognese"), v)).toBe(false);
    expect(suitsDiet(dish("tuna-pasta"), v)).toBe(false);
    expect(suitsDiet(dish("pad-thai"), v)).toBe(false);
    expect(suitsDiet(dish("chickpea-curry"), v)).toBe(true);
    expect(suitsDiet(dish("omelette"), v)).toBe(true);
  });

  it("vegan also hides eggs, dairy and honey; pescatarian keeps fish", () => {
    expect(suitsDiet(dish("omelette"), diet({ style: "vegan" }))).toBe(false);
    expect(suitsDiet(dish("yoghurt-bowl"), diet({ style: "vegan" }))).toBe(false);
    expect(suitsDiet(dish("chickpea-curry"), diet({ style: "vegan" }))).toBe(true);
    expect(suitsDiet(dish("salmon-potatoes"), diet({ style: "pescatarian" }))).toBe(true);
    expect(suitsDiet(dish("bolognese"), diet({ style: "pescatarian" }))).toBe(false);
  });

  it("allergies and never-eat foods hide dishes that need them, but not ones where it is only optional", () => {
    expect(suitsDiet(dish("satay"), diet({ allergies: ["nuts"] }))).toBe(false);
    expect(suitsDiet(dish("carbonara"), diet({ allergies: ["gluten"] }))).toBe(false);
    expect(suitsDiet(dish("chicken-curry"), diet({ avoid: ["coconut-milk"] }))).toBe(false);
    // Spinach is only nice to have in a chickpea curry.
    expect(suitsDiet(dish("chickpea-curry"), diet({ avoid: ["spinach"] }))).toBe(true);
    expect(avoidedIngredients(diet({ allergies: ["eggs"] })).has("mayonnaise")).toBe(true);
  });
});

describe("diet with specific kinds", () => {
  it("ruling out a general ingredient rules out dishes that need one of its kinds", () => {
    // Risotto needs risotto rice, a kind of rice.
    expect(suitsDiet(dish("risotto"), { allergies: [], avoid: ["rice"] })).toBe(false);
    expect(suitsDiet(dish("risotto"), { allergies: [], avoid: ["basmati-rice"] })).toBe(true);
  });
});
