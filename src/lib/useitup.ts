import type { Dish } from "./dishes";
import { ingredientCategory, ingredientGroup, resolveIngredient, type Category } from "./ingredients";
import type { Location } from "./locations";

const DAY = 24 * 60 * 60 * 1000;

/** Roughly how many days fresh food keeps in the fridge or the fruit bowl. */
const KEEPS: Record<Category, number | null> = { "Meat & fish": 2, Produce: 5, "Dairy & eggs": 7, Cupboard: null };

/** Fresh things that keep much longer than others in their group. */
const KEEPS_LONGER: Record<string, number | null> = {
  egg: 21,
  butter: 30,
  cheese: 21,
  parmesan: 30,
  potato: 21,
  onion: 30,
  garlic: 30,
  "sweet-potato": 21,
  "butternut-squash": 30,
  apple: 21,
  lemon: 14,
  lime: 14,
  orange: 14,
  carrot: 14,
  cabbage: 14,
  ginger: 21,
  tofu: 7,
  "fish-fingers": null,
  "mixed-veg": null,
};

export interface AgingItem {
  name: string;
  location: Location;
  /** When it was added to the pantry, if known. */
  added?: number;
  /** Marked by hand as needing eating soon. */
  useSoon?: boolean;
}

/** How many days an ingredient keeps once bought, or null if it keeps for ages. */
export function keepsFor(id: string): number | null {
  for (const key of [id, ingredientGroup(id)]) if (key && key in KEEPS_LONGER) return KEEPS_LONGER[key];
  const category = ingredientCategory(id);
  return category ? KEEPS[category] : null;
}

/** True when an item should be eaten soon: marked so, or fresh food kept for a while. */
export function needsUsingSoon(item: AgingItem, now?: number): boolean {
  if (item.useSoon) return true;
  if (item.location === "Freezer" || item.added === undefined) return false;
  const id = resolveIngredient(item.name);
  const days = id ? keepsFor(id) : null;
  // The clock is only read when it matters, so rendering an empty pantry never reads it.
  return days !== null && (now ?? Date.now()) - item.added >= days * DAY;
}

/** Ingredient ids (and their general ones) of everything that needs eating soon. */
export function useSoonIngredients(pantry: AgingItem[], now?: number): Set<string> {
  const ids = new Set<string>();
  for (const item of pantry) {
    if (!needsUsingSoon(item, now)) continue;
    const id = resolveIngredient(item.name);
    if (!id) continue;
    ids.add(id);
    const group = ingredientGroup(id);
    if (group) ids.add(group);
  }
  return ids;
}

/** Which of a dish's ingredients would use up food that needs eating soon. */
export const usesUp = (dish: Dish, soon: Set<string>): string[] => [...dish.needs, ...(dish.optional ?? [])].filter((id) => soon.has(id));

/** Dishes that use up the most food needing eating soon first; otherwise the order is kept. */
export function useItUpFirst<T extends { dish: Dish }>(options: T[], soon: Set<string>): T[] {
  if (soon.size === 0) return options;
  return options
    .map((o, index) => ({ o, index, score: usesUp(o.dish, soon).length }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ o }) => o);
}
