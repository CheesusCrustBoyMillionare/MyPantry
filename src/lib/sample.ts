import type { Location } from "./locations";

/**
 * A made-up kitchen scan for trying the app without a camera or an API key.
 * It mixes confident items, ones the scan is unsure about (which are not added until
 * confirmed), and one that is not a known ingredient, so every case shows.
 */
export type SampleItem = { name: string; quantity: string; location: Location; unsure?: boolean };

/** Equipment the sample scan "spots": enough that a tester can still cook most dishes. */
export const SAMPLE_EQUIPMENT = ["hob", "oven", "saucepan", "frying-pan", "microwave", "kettle"];

const at = (location: Location, rows: Array<[name: string, quantity: string, unsure?: boolean]>): SampleItem[] =>
  rows.map(([name, quantity, unsure]) => ({ name, quantity, location, ...(unsure ? { unsure } : {}) }));

export const SAMPLE_KITCHEN: SampleItem[] = [
  ...at("Cupboard", [
    ["Spaghetti", "2 packs"],
    ["Basmati rice", "1 bag"],
    ["Chopped tomatoes", "3 tins"],
    ["Olive oil", "1 bottle"],
    ["Soy sauce", "half a bottle"],
    ["Garlic", "1 bulb"],
    ["Onions", "4"],
    ["Plain flour", "1 bag"],
    ["Tinned tuna", "2 tins"],
    ["Chickpeas", "1 tin"],
    ["Curry paste", "1 jar", true],
    ["Digestive biscuits", "1 pack"],
  ]),
  ...at("Fridge", [
    ["Eggs", "6"],
    ["Milk", "1 litre"],
    ["Butter", "1 block"],
    ["Cheddar cheese", "1 block"],
    ["Bacon", "1 pack"],
    ["Chicken breasts", "2"],
    ["Red pepper", "2"],
    ["Carrots", "5"],
    ["Mayonnaise", "1 jar"],
    ["Parmesan", "a wedge", true],
    ["Orange juice", "1 carton"],
  ]),
  ...at("Freezer", [
    ["Frozen peas", "1 bag"],
    ["Sweetcorn", "1 bag"],
    ["Minced beef", "500g", true],
    ["Frozen pizza", "2"],
  ]),
];
