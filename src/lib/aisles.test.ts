import { describe, expect, it } from "vitest";
import { aisleOf, byAisle, putAwayIn } from "./aisles";
import { INGREDIENTS } from "./ingredients";

describe("aisleOf", () => {
  it("puts things where a shop keeps them", () => {
    expect(aisleOf("Onions")).toBe("Fruit & veg");
    expect(aisleOf("Sourdough bread")).toBe("Bakery");
    expect(aisleOf("Chicken thighs")).toBe("Meat & fish");
    expect(aisleOf("Tinned tuna")).toBe("Tins & jars");
    expect(aisleOf("Cheddar")).toBe("Dairy & eggs");
    expect(aisleOf("Penne")).toBe("Pasta, rice & grains");
    expect(aisleOf("Basmati rice")).toBe("Pasta, rice & grains");
    expect(aisleOf("Chopped tomatoes")).toBe("Tins & jars");
    expect(aisleOf("Plain flour")).toBe("Baking");
    expect(aisleOf("Olive oil")).toBe("Oils, sauces & spices");
    expect(aisleOf("Smoked paprika")).toBe("Oils, sauces & spices");
    expect(aisleOf("Frozen peas")).toBe("Frozen");
    expect(aisleOf("Frozen prawns")).toBe("Frozen");
    expect(aisleOf("Washing-up liquid")).toBe("Other");
  });

  it("knows an aisle for every ingredient", () => {
    for (const i of INGREDIENTS) expect(aisleOf(i.name), i.id).not.toBe("Other");
  });
});

describe("byAisle", () => {
  it("groups in walking order and skips empty aisles", () => {
    const groups = byAisle(["Frozen peas", "Milk", "Bananas", "Eggs", "Bin bags"], (n) => n);
    expect(groups).toEqual([
      { aisle: "Fruit & veg", items: ["Bananas"] },
      { aisle: "Dairy & eggs", items: ["Milk", "Eggs"] },
      { aisle: "Frozen", items: ["Frozen peas"] },
      { aisle: "Other", items: ["Bin bags"] },
    ]);
  });
});

describe("putAwayIn", () => {
  it("chills fresh meat and dairy, freezes frozen food, shelves the rest", () => {
    expect(putAwayIn("Milk")).toBe("Fridge");
    expect(putAwayIn("Minced beef")).toBe("Fridge");
    expect(putAwayIn("Frozen peas")).toBe("Freezer");
    expect(putAwayIn("Spaghetti")).toBe("Cupboard");
    expect(putAwayIn("Tinned tuna")).toBe("Cupboard");
  });
});
