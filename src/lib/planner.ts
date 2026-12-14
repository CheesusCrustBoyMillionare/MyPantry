import { DISHES, type Dish } from "./dishes";
import { ingredientGroup, resolveIngredient } from "./ingredients";

export type Preference = "like" | "dislike";
export type Preferences = Record<string, Preference | undefined>;

/**
 * The set of known ingredient ids covered by a list of free-text item names. A specific
 * kind also covers its general ingredient: penne in the pantry means there is pasta.
 */
export function stockFrom(names: string[]): Set<string> {
  const stock = new Set<string>();
  for (const name of names) {
    const id = resolveIngredient(name);
    if (!id) continue;
    stock.add(id);
    const group = ingredientGroup(id);
    if (group) stock.add(group);
  }
  return stock;
}

export const missingFor = (dish: Dish, stock: Set<string>): string[] =>
  dish.needs.filter((id) => !stock.has(id));

export interface DishOption {
  dish: Dish;
  missing: string[];
  liked: boolean;
}

/**
 * Dishes to offer when someone is hungry: everything not disliked, the ones
 * that can be made now first (liked ahead of unrated, quicker ahead of slower),
 * then near misses by how little is missing.
 */
export function whatCanIMake(stock: Set<string>, prefs: Preferences, dishes: Dish[] = DISHES): DishOption[] {
  return dishes
    .filter((d) => prefs[d.id] !== "dislike")
    .map((dish) => ({ dish, missing: missingFor(dish, stock), liked: prefs[dish.id] === "like" }))
    .sort(
      (a, b) =>
        a.missing.length - b.missing.length ||
        Number(b.liked) - Number(a.liked) ||
        a.dish.minutes - b.dish.minutes,
    );
}

export interface PlanItem {
  ingredientId: string;
  /** Ids of the liked dishes in this plan that need the ingredient. */
  forDishes: string[];
}

export interface ShoppingPlan {
  items: PlanItem[];
  /** Liked dishes that become makeable after buying every item, in pick order. */
  unlocked: Dish[];
  /** Liked dishes that can already be made. */
  alreadyMakeable: Dish[];
  /** Liked dishes that did not fit in the item limit. */
  leftOut: Dish[];
}

/**
 * Choose what to buy so the most liked dishes become makeable for the fewest
 * items. Greedy: repeatedly take the dish whose still-missing ingredients
 * unlock the most dishes per item bought, until the item limit is reached.
 */
export function planShopping(
  stock: Set<string>,
  prefs: Preferences,
  maxItems: number = Infinity,
  dishes: Dish[] = DISHES,
): ShoppingPlan {
  const liked = dishes.filter((d) => prefs[d.id] === "like");
  const have = new Set(stock);
  const alreadyMakeable = liked.filter((d) => missingFor(d, have).length === 0);
  let remaining = liked.filter((d) => !alreadyMakeable.includes(d));
  const bought: string[] = [];
  const unlocked: Dish[] = [];

  for (;;) {
    let best: { cost: string[]; gains: Dish[] } | null = null;
    for (const dish of remaining) {
      const cost = missingFor(dish, have);
      if (bought.length + cost.length > maxItems) continue;
      const after = new Set([...have, ...cost]);
      const gains = remaining.filter((d) => missingFor(d, after).length === 0);
      const better =
        !best ||
        gains.length * best.cost.length > best.gains.length * cost.length ||
        (gains.length * best.cost.length === best.gains.length * cost.length && cost.length < best.cost.length);
      if (better) best = { cost, gains };
    }
    if (!best) break;
    for (const id of best.cost) {
      have.add(id);
      bought.push(id);
    }
    unlocked.push(...best.gains);
    remaining = remaining.filter((d) => !best.gains.includes(d));
  }

  return {
    items: bought.map((ingredientId) => ({
      ingredientId,
      forDishes: unlocked.filter((d) => d.needs.includes(ingredientId)).map((d) => d.id),
    })),
    unlocked,
    alreadyMakeable,
    leftOut: remaining,
  };
}
