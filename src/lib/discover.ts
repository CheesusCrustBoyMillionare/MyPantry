import { DISHES, type Dish } from "./dishes";
import { INGREDIENTS } from "./ingredients";
import type { Preferences } from "./planner";

export const SET_SIZE = 10;
/** At most this many of each personalised set are wildcards (one in five), so tastes can still widen. */
const WILDCARDS = 4;

/** One dish in a suggested set, and why it was picked. */
export interface Pick {
  id: string;
  /** The liked dish this one is most like, when it was picked for that. */
  because?: string;
  /** A wildcard: picked to keep the set varied, not for a like. */
  different?: boolean;
}

// Everyday basics say little about what a dish is like, so they don't count towards similarity.
const BASICS = new Set(["oil", "onion", "garlic", "butter", "stock", "flour", "sugar", "milk", "egg"]);
const MEAT_OR_FISH = new Set(INGREDIENTS.filter((i) => i.category === "Meat & fish").map((i) => i.id));

const keyIngredients = (d: Dish) => d.needs.filter((id) => !BASICS.has(id));
const isVegetarian = (d: Dish) => !d.needs.some((id) => MEAT_OR_FISH.has(id));

/**
 * How alike two dishes are, from 0 up to about 7: the same cuisine, the same kind
 * of meal, the same main ingredients and whether both are vegetarian all count.
 */
export function similarity(a: Dish, b: Dish): number {
  const ka = new Set(keyIngredients(a));
  const kb = keyIngredients(b);
  const shared = kb.filter((id) => ka.has(id)).length;
  const union = ka.size + kb.length - shared;
  return (
    (a.cuisine === b.cuisine ? 2 : 0) +
    (a.kind === b.kind ? 1.5 : 0) +
    (union ? (3 * shared) / union : 0) +
    (isVegetarian(a) === isVegetarian(b) ? 0.5 : 0)
  );
}

/** A small seeded random number generator, so a set can be repeated in tests. */
function random(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], seed: number): T[] {
  const next = random(seed);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Pick `count` dishes spread across as many kinds of meal and cuisines as possible. */
function varied(pool: Dish[], count: number, seed: number, already: Dish[] = []): Dish[] {
  const kinds = new Map<string, number>();
  const cuisines = new Map<string, number>();
  const note = (d: Dish) => {
    kinds.set(d.kind, (kinds.get(d.kind) ?? 0) + 1);
    cuisines.set(d.cuisine, (cuisines.get(d.cuisine) ?? 0) + 1);
  };
  already.forEach(note);
  const left = shuffled(pool, seed);
  const picked: Dish[] = [];
  while (picked.length < count && left.length > 0) {
    let best = 0;
    let bestCost = Infinity;
    left.forEach((d, i) => {
      const cost = 2 * (kinds.get(d.kind) ?? 0) + (cuisines.get(d.cuisine) ?? 0);
      if (cost < bestCost) [best, bestCost] = [i, cost];
    });
    const [d] = left.splice(best, 1);
    picked.push(d);
    note(d);
  }
  return picked;
}

/**
 * Dishes that can go in the next set: not yet rated, and not shown before unless
 * everything unrated has been shown. Dishes this kitchen can cook come first.
 */
function candidates(prefs: Preferences, seen: ReadonlySet<string>, exclude: ReadonlySet<string>, canMake: (d: Dish) => boolean, dishes: Dish[]) {
  const unrated = dishes.filter((d) => !prefs[d.id] && !exclude.has(d.id));
  const fresh = unrated.filter((d) => !seen.has(d.id));
  const pool = fresh.length > 0 ? fresh : unrated;
  const cookable = pool.filter(canMake);
  return cookable.length >= SET_SIZE ? cookable : [...cookable, ...pool.filter((d) => !canMake(d))];
}

interface NextSetOptions {
  prefs: Preferences;
  /** Every dish shown in earlier sets. */
  seen?: ReadonlySet<string>;
  /** Dishes that must not be picked at all, such as ones already on screen. */
  exclude?: ReadonlySet<string>;
  canMake?: (d: Dish) => boolean;
  seed?: number;
  dishes?: Dish[];
}

/**
 * The next set of dishes to rate. With nothing liked yet it is a broad mix of meal
 * kinds and cuisines. Once some dishes are liked, most of the set is the unrated
 * dishes most like them (and least like the dislikes), kept varied so one like does
 * not fill the set, plus a few wildcards from elsewhere.
 */
export function nextSet({ prefs, seen = new Set(), exclude = new Set(), canMake = () => true, seed = 1, dishes = DISHES }: NextSetOptions): Pick[] {
  const pool = candidates(prefs, seen, exclude, canMake, dishes);
  const liked = dishes.filter((d) => prefs[d.id] === "like");
  const disliked = dishes.filter((d) => prefs[d.id] === "dislike");
  const size = Math.min(SET_SIZE, pool.length);

  if (liked.length === 0) return varied(pool, size, seed).map((d) => ({ id: d.id }));

  // How well each dish fits: its closest likes, minus how close it is to a dislike.
  const fit = new Map<string, { score: number; because: string }>();
  for (const d of pool) {
    const toLikes = liked.map((l) => ({ l, s: similarity(d, l) })).sort((a, b) => b.s - a.s);
    const top = toLikes.slice(0, 3);
    const nearestDislike = Math.max(0, ...disliked.map((x) => similarity(d, x)));
    fit.set(d.id, { score: top.reduce((sum, t) => sum + t.s, 0) / top.length - 0.6 * nearestDislike, because: toLikes[0].l.id });
  }

  // Take the best fits one at a time, marking down dishes too like ones already taken.
  const wanted = Math.max(0, size - Math.min(WILDCARDS, Math.floor(size / 5)));
  const left = [...pool];
  const picked: Dish[] = [];
  while (picked.length < wanted && left.length > 0) {
    let best = 0;
    let bestValue = -Infinity;
    left.forEach((d, i) => {
      const crowding = Math.max(0, ...picked.map((p) => similarity(d, p)));
      const value = fit.get(d.id)!.score - 0.35 * crowding;
      if (value > bestValue) [best, bestValue] = [i, value];
    });
    picked.push(...left.splice(best, 1));
  }

  const wild = varied(left, size - picked.length, seed, picked);
  return [
    ...picked.map((d) => ({ id: d.id, because: fit.get(d.id)!.because })),
    ...wild.map((d) => ({ id: d.id, different: true })),
  ];
}
