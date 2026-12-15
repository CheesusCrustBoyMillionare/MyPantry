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

export interface CookedStats {
  /** Different dishes cooked, ever. */
  tried: number;
  /** Times a dish was cooked in the last 7 days. */
  thisWeek: number;
}

/** A gentle tally of what has been cooked, for the home page. */
export function cookedStats(cooked: { dish: string; at: number }[] | undefined, at?: number): CookedStats {
  const list = cooked ?? [];
  // The clock is read only when there is something to count: the page is built before anyone has cooked.
  if (list.length === 0) return { tried: 0, thisWeek: 0 };
  const now = at ?? Date.now();
  return { tried: new Set(list.map((c) => c.dish)).size, thisWeek: list.filter((c) => now - c.at < 7 * DAY).length };
}

/** How many days since the pantry was last checked or changed, once that is a week or more; otherwise null. */
export function pantryCheckDue(touchedAt: number | undefined, itemCount: number, at?: number): number | null {
  if (touchedAt === undefined || itemCount === 0) return null;
  const now = at ?? Date.now();
  const days = Math.floor((now - touchedAt) / DAY);
  return days >= 7 ? days : null;
}
