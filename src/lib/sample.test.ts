import { describe, expect, it } from "vitest";
import { resolveIngredient } from "./ingredients";
import { EQUIPMENT } from "./equipment";
import { SAMPLE_EQUIPMENT, SAMPLE_SCANS } from "./sample";

describe("sample scans", () => {
  it("map to the ingredients the dishes use, apart from the deliberate unknowns", () => {
    const resolved = Object.fromEntries(
      Object.values(SAMPLE_SCANS).flat().map((item) => [item.name, resolveIngredient(item.name)]),
    );
    expect(resolved).toEqual({
      Spaghetti: "pasta",
      "Basmati rice": "rice",
      "Chopped tomatoes": "canned-tomatoes",
      "Olive oil": "oil",
      "Soy sauce": "soy-sauce",
      Garlic: "garlic",
      Onions: "onion",
      "Plain flour": "flour",
      "Tinned tuna": "tuna",
      Chickpeas: "chickpeas",
      "Curry paste": "curry-paste",
      "Digestive biscuits": null,
      Eggs: "egg",
      Milk: "milk",
      Butter: "butter",
      "Cheddar cheese": "cheese",
      Bacon: "bacon",
      "Chicken breasts": "chicken",
      "Red pepper": "bell-pepper",
      Carrots: "carrot",
      Mayonnaise: "mayonnaise",
      Parmesan: "parmesan",
      "Orange juice": null,
      "Frozen peas": "peas",
      Sweetcorn: "sweetcorn",
      "Minced beef": "minced-beef",
      "Frozen pizza": null,
    });
  });

  it("only spot known equipment", () => {
    for (const id of Object.values(SAMPLE_EQUIPMENT).flat()) expect(EQUIPMENT.map((e) => e.id)).toContain(id);
  });
});
