import { describe, expect, it } from "vitest";
import { cookedWhen, pantryMatches } from "./cooking";
import { DISHES } from "./dishes";

const dish = (id: string) => DISHES.find((d) => d.id === id)!;
const item = (id: string, name: string) => ({ id, name });

describe("pantryMatches", () => {
  it("finds the pantry items a dish uses, needed ones first, by the names in the pantry", () => {
    const pantry = [item("1", "Basmati rice"), item("2", "Chicken thighs"), item("3", "Spinach"), item("4", "Milk"), item("5", "Onions")];
    const found = pantryMatches(dish("chicken-curry"), pantry);
    expect(found.map((m) => [m.itemName, m.optional])).toEqual([
      ["Chicken thighs", false],
      ["Onions", false],
      ["Basmati rice", false],
      ["Spinach", true],
    ]);
  });

  it("guesses that fresh meat and fish are used up, and the rest has some left", () => {
    const pantry = [item("1", "Minced beef"), item("2", "Spaghetti"), item("3", "Garlic"), item("4", "Parmesan")];
    const found = pantryMatches(dish("bolognese"), pantry);
    expect(found.filter((m) => m.usedUpByDefault).map((m) => m.itemName)).toEqual(["Minced beef"]);
  });

  it("is empty when nothing in the pantry is in the dish", () => {
    expect(pantryMatches(dish("omelette"), [item("1", "Rice")])).toEqual([]);
  });
});

describe("cookedWhen", () => {
  const now = new Date(2026, 11, 13, 19, 0).getTime();
  it("says today, yesterday, days ago, then the date", () => {
    expect(cookedWhen(new Date(2026, 11, 13, 8, 0).getTime(), now)).toBe("today");
    expect(cookedWhen(new Date(2026, 11, 12, 23, 0).getTime(), now)).toBe("yesterday");
    expect(cookedWhen(new Date(2026, 11, 9, 12, 0).getTime(), now)).toBe("4 days ago");
    expect(cookedWhen(new Date(2026, 11, 1, 12, 0).getTime(), now)).toBe("on 1 Dec");
  });
});

describe("pantryMatches with specific kinds", () => {
  it("matches a specific pantry item to the general ingredient a dish needs", () => {
    const found = pantryMatches(dish("tomato-pasta"), [item("1", "Penne"), item("2", "Extra virgin olive oil")]);
    expect(found.map((m) => [m.itemName, m.ingredientId])).toEqual([
      ["Penne", "pasta"],
      ["Extra virgin olive oil", "oil"],
    ]);
  });
});
