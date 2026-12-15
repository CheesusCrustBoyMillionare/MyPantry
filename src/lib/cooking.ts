import type { Dish } from "./dishes";
import { covers, ingredientCategory, resolveIngredient } from "./ingredients";

export interface PantryMatch {
  /** The pantry item, as the person named it. */
  itemId: string;
  itemName: string;
  ingredientId: string;
  /** A "nice to have" ingredient rather than one the dish needs. */
  optional: boolean;
  /** Fresh meat and fish usually go in one meal; everything else is assumed to have some left. */
  usedUpByDefault: boolean;
}

/** The pantry items a dish uses, in the order the recipe lists them (needed ones first). */
export function pantryMatches(dish: Dish, pantry: { id: string; name: string }[]): PantryMatch[] {
  const resolved = pantry.map((p) => ({ p, id: resolveIngredient(p.name) }));
  const wanted = [...dish.needs.map((id) => ({ id, optional: false })), ...(dish.optional ?? []).map((id) => ({ id, optional: true }))];
  return wanted.flatMap(({ id, optional }) =>
    resolved
      .filter((r) => r.id !== null && covers(r.id, id))
      .map(({ p }) => ({
        itemId: p.id,
        itemName: p.name,
        ingredientId: id,
        optional,
        usedUpByDefault: !optional && ingredientCategory(id) === "Meat & fish",
      })),
  );
}

const DAY = 24 * 60 * 60 * 1000;

/** "today", "yesterday", "3 days ago", or "on 4 Dec" for anything a week or more back. */
export function cookedWhen(at: number, now: number = Date.now()): string {
  const midnight = (t: number) => new Date(new Date(t).toDateString()).getTime();
  const days = Math.round((midnight(now) - midnight(at)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return `on ${new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
}

/**
 * Dishes worth cooking again: ones cooked and liked, most recently cooked first, each once.
 */
export function cookAgain(cooked: { dish: string; at: number }[], liked: (dishId: string) => boolean, limit = 5): { dish: string; at: number }[] {
  const seen = new Set<string>();
  const out: { dish: string; at: number }[] = [];
  for (const entry of [...cooked].sort((a, b) => b.at - a.at)) {
    if (seen.has(entry.dish) || !liked(entry.dish)) continue;
    seen.add(entry.dish);
    out.push(entry);
    if (out.length === limit) break;
  }
  return out;
}
