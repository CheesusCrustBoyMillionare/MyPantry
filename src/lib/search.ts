import type { Dish } from "./dishes";
import { ingredientName, normalise } from "./ingredients";

/**
 * Does a dish match what was typed in the search box? Every word typed must appear
 * in the dish's name, its cuisine, its kind of meal or the names of its ingredients
 * ("chicken rice" finds stir-fry and curry, "mexican beef" finds tacos and chilli). Matching ignores case, punctuation and plurals. An empty search matches all.
 */
export function matchesSearch(dish: Dish, query: string): boolean {
  const words = normalise(query).split(" ").filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalise([dish.name, dish.cuisine, dish.kind, ...[...dish.needs, ...(dish.optional ?? [])].map(ingredientName)].join(" "));
  return words.every((word) => haystack.includes(word));
}
