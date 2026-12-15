import { describe, expect, it } from "vitest";
import { amountFor } from "./amounts";
import { DISHES } from "./dishes";
import { INGREDIENTS } from "./ingredients";
import { stockFrom } from "./planner";
import { splitSteps } from "./steps";
import { SWAPS, swapName, swapsFor } from "./swaps";

describe("amountFor", () => {
  it("scales a portion to the number of people and rounds it sensibly", () => {
    expect(amountFor("minced-beef", 4)).toBe("500 g");
    expect(amountFor("minced-beef", 1)).toBe("130 g");
    expect(amountFor("pasta", 2)).toBe("200 g");
    expect(amountFor("spaghetti", 3)).toBe("300 g");
    expect(amountFor("pasta", 12)).toBe("1.2 kg");
    expect(amountFor("garlic", 1)).toBe("1 clove");
    expect(amountFor("garlic", 4)).toBe("4 cloves");
    expect(amountFor("canned-tomatoes", 2)).toBe("1 tin");
    expect(amountFor("canned-tomatoes", 3)).toBe("1½ tins");
    expect(amountFor("onion", 1)).toBe("½");
    expect(amountFor("onion", 3)).toBe("1½");
    expect(amountFor("egg", 2)).toBe("4");
    expect(amountFor("oil", 1)).toBe("1 tbsp");
    expect(amountFor("cumin", 6)).toBe("1 tbsp");
    expect(amountFor("salt-pepper", 4)).toBe("to taste");
  });

  it("has an amount for everything a dish needs", () => {
    for (const dish of DISHES) for (const id of dish.needs) expect(amountFor(id, 2), `${dish.id}: ${id}`).not.toBe("");
  });

  it("has an amount for every ingredient", () => {
    for (const i of INGREDIENTS) expect(amountFor(i.id, 2), i.id).not.toBe("");
  });
});

describe("splitSteps", () => {
  it("makes a step of each sentence and each ', then'", () => {
    expect(splitSteps("Brown the mince with onion and garlic, simmer with tomatoes for 25 minutes, serve over pasta.")).toEqual([
      "Brown the mince with onion and garlic, simmer with tomatoes for 25 minutes, serve over pasta.",
    ]);
    expect(splitSteps("Melt butter, stir in flour, then whisk in warm milk gradually until smooth and thick.")).toEqual([
      "Melt butter, stir in flour.",
      "Whisk in warm milk gradually until smooth and thick.",
    ]);
    expect(splitSteps("Cook the pasta. Stir through the pesto")).toEqual(["Cook the pasta.", "Stir through the pesto."]);
  });

  it("gives every dish at least one step", () => {
    for (const dish of DISHES) expect(splitSteps(dish.method).length, dish.id).toBeGreaterThan(0);
  });
});

describe("swapsFor", () => {
  const dish = (needs: string[]) => ({ ...DISHES[0], needs });

  it("offers something in stock for a missing ingredient", () => {
    expect(swapsFor(dish(["pasta", "cream"]), stockFrom(["Penne", "Greek yoghurt"]))).toEqual([{ need: "cream", use: "yoghurt" }]);
  });

  it("leaves out what the diet avoids and what the dish already uses", () => {
    expect(swapsFor(dish(["chicken"]), stockFrom(["Turkey", "Tofu"]), new Set(["turkey", "pork", "chicken"]))).toEqual([{ need: "chicken", use: "tofu" }]);
    expect(swapsFor(dish(["lemon", "lime"]), stockFrom(["Lime"]))).toEqual([]);
  });

  it("names a swap after the pantry item", () => {
    expect(swapName("cheese", ["Penne", "Cheddar"])).toBe("cheddar");
    expect(swapName("cheese", [])).toBe("cheese");
  });

  it("only names known ingredients", () => {
    const ids = new Set(INGREDIENTS.map((i) => i.id));
    for (const [need, uses] of Object.entries(SWAPS)) for (const id of [need, ...uses]) expect(ids.has(id), id).toBe(true);
  });
});
