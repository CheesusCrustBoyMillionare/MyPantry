import { ingredientCategory, ingredientGroup, resolveIngredient } from "./ingredients";
import type { Location } from "./locations";

/** Supermarket aisles, in the order most shops are walked: fresh first, frozen last. */
export const AISLES = [
  "Fruit & veg",
  "Bakery",
  "Meat & fish",
  "Dairy & eggs",
  "Pasta, rice & grains",
  "Tins & jars",
  "Baking",
  "Oils, sauces & spices",
  "Snacks & treats",
  "Frozen",
  "Other",
] as const;
export type Aisle = (typeof AISLES)[number];

const BY_ID: Record<string, Aisle> = Object.fromEntries(
  (
    [
      ["Bakery", "bread pitta naan burger-buns tortilla pizza-base"],
      ["Pasta, rice & grains", "pasta rice noodles lasagne-sheets gnocchi couscous oats quinoa bulgur barley polenta"],
      ["Baking", "flour sugar baking-powder yeast cornflour breadcrumbs puff-pastry"],
      [
        "Oils, sauces & spices",
        "oil soy-sauce chilli-powder stock mayonnaise fish-sauce vinegar ketchup mustard cumin paprika cinnamon mixed-herbs hot-sauce bbq-sauce miso salt-pepper",
      ],
      ["Snacks & treats", "tortilla-chips chocolate nuts dried-fruit biscuits"],
      ["Frozen", "peas mixed-veg ice-cream fish-fingers"],
      ["Tins & jars", "tuna sardines anchovies"],
      ["Dairy & eggs", "tofu"],
    ] as Array<[Aisle, string]>
  ).flatMap(([aisle, ids]) => ids.split(" ").map((id) => [id, aisle])),
);

const BY_CATEGORY = { Produce: "Fruit & veg", "Dairy & eggs": "Dairy & eggs", "Meat & fish": "Meat & fish", Cupboard: "Tins & jars" } as const;

/** Which aisle a shopping-list item is found in. */
export function aisleOf(name: string): Aisle {
  if (/\bfrozen\b/i.test(name)) return "Frozen";
  const id = resolveIngredient(name);
  if (!id) return "Other";
  const group = ingredientGroup(id);
  const aisle = BY_ID[id] ?? (group && BY_ID[group]);
  if (aisle) return aisle;
  const category = ingredientCategory(id);
  return category ? BY_CATEGORY[category] : "Other";
}

/** Items sorted into aisles, in walking order, leaving out empty aisles. */
export function byAisle<T>(items: T[], name: (item: T) => string): Array<{ aisle: Aisle; items: T[] }> {
  const groups = new Map<Aisle, T[]>();
  for (const item of items) {
    const aisle = aisleOf(name(item));
    groups.set(aisle, [...(groups.get(aisle) ?? []), item]);
  }
  return AISLES.filter((a) => groups.has(a)).map((aisle) => ({ aisle, items: groups.get(aisle)! }));
}

/** Where something bought is put away at home, judged from its aisle. */
export function putAwayIn(name: string): Location {
  const aisle = aisleOf(name);
  if (aisle === "Frozen") return "Freezer";
  return aisle === "Meat & fish" || aisle === "Dairy & eggs" ? "Fridge" : "Cupboard";
}
