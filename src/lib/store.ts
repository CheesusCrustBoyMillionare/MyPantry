"use client";

import { useSyncExternalStore } from "react";
import { putAwayIn } from "./aisles";
import { MAX_SERVINGS, MIN_SERVINGS } from "./amounts";
import type { Day, Week } from "./week";
import { type Diet, suitsDiet } from "./diet";
import { nextSet, type Pick } from "./discover";
import { DISHES } from "./dishes";
import { canCook, EQUIPMENT } from "./equipment";
import { normalise, resolveIngredient } from "./ingredients";
import type { Preference, Preferences } from "./planner";

import { LOCATIONS, type Location } from "./locations";

export { LOCATIONS, type Location };

export interface PantryItem {
  id: string;
  name: string;
  quantity: string;
  location: Location;
  /** When it was added (or restocked), so fresh food that needs eating can be put first. */
  added?: number;
  /** Marked by hand as needing eating soon. */
  useSoon?: boolean;
}

export interface ShoppingItem {
  id: string;
  name: string;
  /** How much to buy, when it came from a recipe scaled to the number of people. */
  quantity?: string;
  checked: boolean;
}

export interface AppState {
  pantry: PantryItem[];
  prefs: Preferences;
  shopping: ShoppingItem[];
  /** Ids of the kitchen equipment owned, or null until the person has said (then all is assumed). */
  equipment: string[] | null;
  /** The "For you" sets on the Dishes page, or null before the first one is made. */
  discovery: Discovery | null;
  /** Which Amazon store the shopping list links to; unset means the default. */
  amazonStore?: string;
  /** Eating style, allergies and foods never eaten; unset until asked, so it can be asked first. */
  diet?: Diet;
  /** True once the guided setup has been finished. */
  setupDone?: boolean;
  /** The dish planned for each day of the week. */
  week?: Week;
  /** How many people meals are for; recipes and the shopping list scale to it. */
  servings?: number;
  /** Dishes marked as cooked, newest first. */
  cooked?: CookedEntry[];
}

export interface CookedEntry {
  dish: string;
  at: number;
}

export interface Discovery {
  /** How many times dishes have been added: 1 for the first lot. */
  round: number;
  /** The dishes on the list, in order; rated ones are hidden and drop off when more are added. */
  current: Pick[];
  /** Every dish shown in an earlier set, so new sets bring new dishes. */
  seen: string[];
  /** How many dishes each "Show more" added, oldest first; the last lot sits at the end of `current`. */
  batches?: number[];
}

const KEY = "mypantry.v1";
const EMPTY: AppState = { pantry: [], prefs: {}, shopping: [], equipment: null, discovery: null };

let state: AppState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...EMPTY, ...(JSON.parse(raw) as Partial<AppState>) };
    // Items saved before add dates were kept start counting from now.
    if (state.pantry.some((p) => p.added === undefined)) {
      const now = Date.now();
      state = { ...state, pantry: state.pantry.map((p) => (p.added === undefined ? { ...p, added: now } : p)) };
      window.localStorage.setItem(KEY, JSON.stringify(state));
    }
  } catch {
    // Unreadable or blocked storage: start empty rather than crash.
  }
}

function update(next: (s: AppState) => AppState) {
  // A page that changes data without showing it (such as Scan) may not have loaded yet;
  // starting from the empty state here would overwrite what is saved.
  if (!loaded) load();
  state = next(state);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: keep working in memory for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function getSnapshot() {
  if (!loaded) load();
  return state;
}

/** The current state, for code outside React (such as a scan finishing). */
export function getAppState(): AppState {
  if (!loaded) load();
  return state;
}

/** The whole app state, kept in this browser's local storage. */
export const useAppState = (): AppState => useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** Two names are the same item if they resolve to one ingredient or read the same. */
const sameItem = (a: string, b: string) => {
  const [ia, ib] = [resolveIngredient(a), resolveIngredient(b)];
  return ia || ib ? ia === ib : normalise(a) === normalise(b);
};

/** True when every name is already on the shopping list. */
export function allOnShoppingList(shopping: ShoppingItem[], names: string[]) {
  return names.length > 0 && names.every((n) => shopping.some((i) => sameItem(i.name, n)));
}

export interface NewPantryItem {
  name: string;
  quantity?: string;
  location?: Location;
}

/** Add items to the pantry; an item already in stock is updated, not duplicated. */
export function addToPantry(items: NewPantryItem[]) {
  update((s) => {
    const pantry = [...s.pantry];
    for (const item of items) {
      const name = item.name.trim();
      if (!name) continue;
      const at = pantry.findIndex((p) => sameItem(p.name, name));
      if (at >= 0) {
        // Restocked: it is fresh again.
        pantry[at] = {
          ...pantry[at],
          quantity: item.quantity?.trim() || pantry[at].quantity,
          location: item.location ?? pantry[at].location,
          added: Date.now(),
          useSoon: undefined,
        };
      } else {
        pantry.push({ id: newId(), name, quantity: item.quantity?.trim() ?? "", location: item.location ?? "Cupboard", added: Date.now() });
      }
    }
    return { ...s, pantry };
  });
}

/** One pantry item a scan added or changed, with how it was before if it was already there. */
export interface ScanAdded extends PantryItem {
  before?: PantryItem;
}

/**
 * Add what a scan found straight away, with no review screen. Returns each item as it now
 * stands in the pantry and a function that undoes the whole scan.
 */
export function addFromScan(items: NewPantryItem[], equipmentIds: string[] = []): { added: ScanAdded[]; undo: () => void } {
  if (!loaded) load();
  const { pantry, equipment } = state;
  addToPantry(items);
  if (equipmentIds.length > 0) addEquipment(equipmentIds);
  const added = new Map<string, ScanAdded>();
  for (const item of items) {
    const now = item.name.trim() && state.pantry.find((p) => sameItem(p.name, item.name));
    if (now && !added.has(now.id)) added.set(now.id, { ...now, before: pantry.find((p) => p.id === now.id) });
  }
  return { added: [...added.values()], undo: () => update((s) => ({ ...s, pantry, equipment })) };
}

/** Take back one item a scan added: removed if it was new, otherwise put back as it was. */
export const undoScanItem = (entry: ScanAdded) =>
  update((s) => ({
    ...s,
    pantry: entry.before ? s.pantry.map((p) => (p.id === entry.id ? entry.before! : p)) : s.pantry.filter((p) => p.id !== entry.id),
  }));

export const updatePantryItem = (id: string, patch: Partial<Omit<PantryItem, "id">>) =>
  update((s) => ({ ...s, pantry: s.pantry.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));

export const removePantryItem = (id: string) =>
  update((s) => ({ ...s, pantry: s.pantry.filter((p) => p.id !== id) }));

/** Set a dish preference; choosing the current one again clears it. */
export const setPreference = (dishId: string, pref: Preference) =>
  update((s) => ({ ...s, prefs: { ...s.prefs, [dishId]: s.prefs[dishId] === pref ? undefined : pref } }));

/** Put a dish's rating back to what it was, for Undo. */
export const restorePreference = (dishId: string, pref: Preference | undefined) =>
  update((s) => ({ ...s, prefs: { ...s.prefs, [dishId]: pref } }));

/** A name, or a name with how much to buy. */
export type NewShoppingItem = string | { name: string; quantity?: string };

function withShopping(list: ShoppingItem[], items: NewShoppingItem[]): ShoppingItem[] {
  const shopping = [...list];
  for (const entry of items) {
    const { name: raw, quantity } = typeof entry === "string" ? { name: entry, quantity: undefined } : entry;
    const name = raw.trim();
    if (!name) continue;
    const at = shopping.findIndex((i) => sameItem(i.name, name));
    if (at < 0) shopping.push({ id: newId(), name, checked: false, ...(quantity ? { quantity } : {}) });
    else if (quantity) shopping[at] = { ...shopping[at], quantity };
  }
  return shopping;
}

export const addToShopping = (names: NewShoppingItem[]) => update((s) => ({ ...s, shopping: withShopping(s.shopping, names) }));

export const toggleShoppingItem = (id: string) =>
  update((s) => ({ ...s, shopping: s.shopping.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)) }));

export const removeShoppingItem = (id: string) =>
  update((s) => ({ ...s, shopping: s.shopping.filter((i) => i.id !== id) }));

/** Bought it: move every ticked shopping item into the pantry. */
export function moveCheckedToPantry() {
  const bought = state.shopping.filter((i) => i.checked);
  addToPantry(bought.map((i) => ({ name: i.name, location: state.pantry.some((p) => sameItem(p.name, i.name)) ? undefined : putAwayIn(i.name) })));
  update((s) => ({ ...s, shopping: s.shopping.filter((i) => !i.checked) }));
}

/**
 * Ticking an item off at the shop: it goes into the pantry, where it is usually kept, and
 * leaves the list. Returns a function that undoes it.
 */
export function buyShoppingItem(id: string): () => void {
  if (!loaded) load();
  const { pantry, shopping } = state;
  const item = shopping.find((i) => i.id === id);
  if (!item) return () => {};
  // Something already in stock stays where it is kept.
  const known = pantry.some((p) => sameItem(p.name, item.name));
  addToPantry([{ name: item.name, quantity: item.quantity, location: known ? undefined : putAwayIn(item.name) }]);
  update((s) => ({ ...s, shopping: s.shopping.filter((i) => i.id !== id) }));
  return () => update((s) => ({ ...s, pantry, shopping }));
}

/** Record what kitchen equipment is owned. */
export const setEquipment = (equipment: string[]) => update((s) => ({ ...s, equipment }));

/** Add equipment to what is owned (from a scan), keeping what was already there. */
export const addEquipment = (ids: string[]) =>
  update((s) => {
    const owned = new Set([...(s.equipment ?? []), ...ids]);
    return { ...s, equipment: EQUIPMENT.map((e) => e.id).filter((id) => owned.has(id)) };
  });

function pickMore(s: AppState, seen: string[], onScreen: string[]): Pick[] {
  return nextSet({
    prefs: s.prefs,
    seen: new Set(seen),
    exclude: new Set(onScreen),
    canMake: (d) => canCook(d, s.equipment) && suitsDiet(d, s.diet),
    seed: Date.now(),
  });
}

/** Make the first "For you" list if there isn't one yet. */
export function startDiscovery() {
  update((s) => (s.discovery ? s : { ...s, discovery: { round: 1, current: pickMore(s, [], []), seen: [] } }));
}

/**
 * Add the next dishes to the bottom of the "For you" list, picked from what has been
 * liked so far. Dishes already rated drop off the list and count as seen.
 */
export function showMoreDiscovery() {
  update((s) => {
    const prev = s.discovery ?? { round: 0, current: [], seen: [] };
    const kept = prev.current.filter((p) => !s.prefs[p.id]);
    const seen = [...new Set([...prev.seen, ...prev.current.map((p) => p.id)])];
    const more = pickMore(s, seen, kept.map((p) => p.id));
    const batches = more.length > 0 ? [...(prev.batches ?? []), more.length] : (prev.batches ?? []);
    return { ...s, discovery: { round: prev.round + 1, current: [...kept, ...more], seen, batches } };
  });
}

/**
 * Undo the last "Show more": take the dishes it added off the end of the list. They were
 * never counted as seen, so they can come back later. Ratings given to them are kept.
 */
export function showFewerDiscovery() {
  update((s) => {
    const prev = s.discovery;
    const last = prev?.batches?.at(-1);
    if (!prev || !last) return s;
    return {
      ...s,
      discovery: { ...prev, round: Math.max(1, prev.round - 1), current: prev.current.slice(0, -last), batches: prev.batches!.slice(0, -1) },
    };
  });
}

export interface Cooked {
  dishId: string;
  /** Ids of the pantry items that were used up. */
  usedUp: string[];
  /** Put the used-up items on the shopping list. */
  restock: boolean;
  /** How it was; this becomes the dish's like or dislike. */
  rating: Preference | undefined;
}

/**
 * "I cooked this": take what was used up out of the pantry (and onto the shopping list if
 * asked), rate the dish, and remember when it was cooked. Returns a function that undoes it.
 */
export function cookDish({ dishId, usedUp, restock, rating }: Cooked): () => void {
  if (!loaded) load();
  const { pantry, shopping, prefs, cooked } = state;
  update((s) => {
    const gone = s.pantry.filter((p) => usedUp.includes(p.id));
    return {
      ...s,
      pantry: s.pantry.filter((p) => !usedUp.includes(p.id)),
      shopping: restock ? withShopping(s.shopping, gone.map((p) => p.name)) : s.shopping,
      prefs: { ...s.prefs, [dishId]: rating },
      cooked: [{ dish: dishId, at: Date.now() }, ...(s.cooked ?? [])].slice(0, 200),
    };
  });
  return () => update((s) => ({ ...s, pantry, shopping, prefs, cooked }));
}

/** When a dish was last cooked, if it has been. */
export const lastCooked = (s: AppState, dishId: string): number | undefined => s.cooked?.find((c) => c.dish === dishId)?.at;

/**
 * Save the diet. Dishes it rules out leave the For you list; before anything is rated the
 * list is picked afresh, so the first set is a full one.
 */
export function setDiet(diet: Diet) {
  update((s) => {
    const next = { ...s, diet };
    const prev = s.discovery;
    if (!prev) return next;
    const rated = Object.values(s.prefs).some(Boolean);
    if (!rated) return { ...next, discovery: { round: 1, current: pickMore(next, [], []), seen: [] } };
    const current = prev.current.filter((p) => {
      const dish = DISHES.find((d) => d.id === p.id);
      return dish && suitsDiet(dish, diet);
    });
    return { ...next, discovery: { ...prev, current, batches: undefined } };
  });
}

/** Mark a pantry item as needing eating soon, or not. */
export const toggleUseSoon = (id: string) =>
  update((s) => ({ ...s, pantry: s.pantry.map((p) => (p.id === id ? { ...p, useSoon: !p.useSoon || undefined } : p)) }));

/** Plan a dish for a day of the week, or clear the day with undefined. */
export const planDay = (day: Day, dishId: string | undefined) => update((s) => ({ ...s, week: { ...s.week, [day]: dishId } }));

/** Empty the week's plan. */
export const clearWeek = () => update((s) => ({ ...s, week: {} }));

/** Set how many people meals are cooked for. */
export const setServings = (servings: number) =>
  update((s) => ({ ...s, servings: Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, Math.round(servings))) }));

export const finishSetup = () => update((s) => ({ ...s, setupDone: true }));

export const setAmazonStore = (id: string) => update((s) => ({ ...s, amazonStore: id }));
