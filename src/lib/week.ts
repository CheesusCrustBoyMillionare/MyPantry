import { amountFor } from "./amounts";
import type { Dish } from "./dishes";
import { missingFor } from "./planner";

/** The days of the week, Monday first. */
export const DAYS = [
  { id: "mon", name: "Monday" },
  { id: "tue", name: "Tuesday" },
  { id: "wed", name: "Wednesday" },
  { id: "thu", name: "Thursday" },
  { id: "fri", name: "Friday" },
  { id: "sat", name: "Saturday" },
  { id: "sun", name: "Sunday" },
] as const;
export type Day = (typeof DAYS)[number]["id"];

/** The dish planned for each day of the week, by dish id. */
export type Week = Partial<Record<Day, string>>;

/** Today's day of the week. */
export const today = (date: Date = new Date()): Day => DAYS[(date.getDay() + 6) % 7].id;

export interface WeekItem {
  ingredientId: string;
  /** How much to buy for every planned dish that needs it. */
  quantity: string;
  /** The planned dishes that need it. */
  forDishes: string[];
}

/**
 * One shop for the whole week: everything the planned dishes still need, with amounts for
 * the number of people eating, added up when several dishes need the same thing.
 */
export function weekShopping(planned: Dish[], stock: Set<string>, servings: number): WeekItem[] {
  const needs = new Map<string, string[]>();
  for (const dish of planned) {
    for (const id of missingFor(dish, stock)) needs.set(id, [...(needs.get(id) ?? []), dish.id]);
  }
  return [...needs].map(([ingredientId, forDishes]) => ({
    ingredientId,
    quantity: amountFor(ingredientId, servings * forDishes.length),
    forDishes,
  }));
}
