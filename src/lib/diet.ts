import { DISHES, type Dish } from "./dishes";
import { ingredientGroup } from "./ingredients";

export const STYLES = [
  { id: "vegetarian", name: "Vegetarian" },
  { id: "vegan", name: "Vegan" },
  { id: "pescatarian", name: "Pescatarian", hint: "fish, no meat" },
] as const;
export type Style = (typeof STYLES)[number]["id"];

const MEAT = ["chicken", "minced-beef", "bacon", "sausage", "beef", "pork", "lamb", "chorizo", "ham", "turkey", "salami", "chicken-stock", "beef-stock"];
const FISH = ["salmon", "tuna", "white-fish", "smoked-salmon", "smoked-fish", "sardines", "anchovies", "fish-fingers", "fish-sauce", "fish-stock"];
const SHELLFISH = ["prawns"];
const DAIRY = ["milk", "butter", "cheese", "mozzarella", "parmesan", "feta", "cream", "yoghurt", "halloumi", "paneer", "cream-cheese", "ricotta", "ice-cream", "chocolate-spread", "pesto"];
const EGGS = ["egg", "mayonnaise"];

export const ALLERGIES = [
  { id: "nuts", name: "Nuts", ingredients: ["peanut-butter", "pesto", "peanut-oil", "almond-milk", "nuts", "chocolate-spread"] },
  { id: "dairy", name: "Dairy", ingredients: DAIRY },
  { id: "eggs", name: "Eggs", ingredients: EGGS },
  {
    id: "gluten",
    name: "Gluten",
    ingredients: ["pasta", "noodles", "bread", "pitta", "naan", "burger-buns", "lasagne-sheets", "gnocchi", "couscous", "breadcrumbs", "puff-pastry", "tortilla", "flour", "soy-sauce", "pizza-base", "biscuits", "barley", "bulgur"],
  },
  { id: "fish", name: "Fish", ingredients: FISH },
  { id: "shellfish", name: "Shellfish", ingredients: SHELLFISH },
  { id: "soy", name: "Soy", ingredients: ["soy-sauce", "tofu", "soy-milk", "miso"] },
] as const;

export interface Diet {
  style?: Style;
  /** Ids from ALLERGIES. */
  allergies: string[];
  /** Ingredient ids never eaten. */
  avoid: string[];
}

const STYLE_AVOIDS: Record<Style, string[]> = {
  vegetarian: [...MEAT, ...FISH, ...SHELLFISH],
  vegan: [...MEAT, ...FISH, ...SHELLFISH, ...DAIRY, ...EGGS, "honey"],
  pescatarian: MEAT,
};

/** Every ingredient id the diet rules out. */
export function avoidedIngredients(diet: Diet | null | undefined): Set<string> {
  if (!diet) return new Set();
  return new Set([
    ...(diet.style ? STYLE_AVOIDS[diet.style] : []),
    ...diet.allergies.flatMap((a) => ALLERGIES.find((x) => x.id === a)?.ingredients ?? []),
    ...diet.avoid,
  ]);
}

/**
 * A dish suits the diet when nothing it needs is ruled out; ruled-out extras are just left off.
 * Ruling out a general ingredient (cheese) also rules out its kinds (cheddar).
 */
export const suitsDiet = (dish: Dish, diet: Diet | null | undefined, avoided = avoidedIngredients(diet)) =>
  !dish.needs.some((id) => avoided.has(id) || avoided.has(ingredientGroup(id) ?? ""));

export function dietDishes(diet: Diet | null | undefined, dishes: Dish[] = DISHES): Dish[] {
  const avoided = avoidedIngredients(diet);
  return avoided.size === 0 ? dishes : dishes.filter((d) => suitsDiet(d, diet, avoided));
}

export const isEmptyDiet = (diet: Diet) => !diet.style && diet.allergies.length === 0 && diet.avoid.length === 0;
