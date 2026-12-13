import type { Location } from "./store";

/**
 * Made-up scan results for trying the app without a camera or an API key.
 * Each list mixes confident items, one the scan is unsure about, and one that is
 * not a known ingredient, so the review screen shows every case.
 */
export type SampleItem = { name: string; quantity: string; unsure?: boolean };

/** Equipment the sample scans "spot", by place. */
export const SAMPLE_EQUIPMENT: Record<Location, string[]> = {
  // Enough that a tester who only uses samples can still cook most dishes.
  Cupboard: ["hob", "oven", "saucepan", "frying-pan"],
  Fridge: ["microwave", "kettle"],
  Freezer: [],
};

export const SAMPLE_SCANS: Record<Location, SampleItem[]> = {
  Cupboard: [
    { name: "Spaghetti", quantity: "2 packs" },
    { name: "Basmati rice", quantity: "1 bag" },
    { name: "Chopped tomatoes", quantity: "3 tins" },
    { name: "Olive oil", quantity: "1 bottle" },
    { name: "Soy sauce", quantity: "half a bottle" },
    { name: "Garlic", quantity: "1 bulb" },
    { name: "Onions", quantity: "4" },
    { name: "Plain flour", quantity: "1 bag" },
    { name: "Tinned tuna", quantity: "2 tins" },
    { name: "Chickpeas", quantity: "1 tin" },
    { name: "Curry paste", quantity: "1 jar", unsure: true },
    { name: "Digestive biscuits", quantity: "1 pack" },
  ],
  Fridge: [
    { name: "Eggs", quantity: "6" },
    { name: "Milk", quantity: "1 litre" },
    { name: "Butter", quantity: "1 block" },
    { name: "Cheddar cheese", quantity: "1 block" },
    { name: "Bacon", quantity: "1 pack" },
    { name: "Chicken breasts", quantity: "2" },
    { name: "Red pepper", quantity: "2" },
    { name: "Carrots", quantity: "5" },
    { name: "Mayonnaise", quantity: "1 jar" },
    { name: "Parmesan", quantity: "a wedge", unsure: true },
    { name: "Orange juice", quantity: "1 carton" },
  ],
  Freezer: [
    { name: "Frozen peas", quantity: "1 bag" },
    { name: "Sweetcorn", quantity: "1 bag" },
    { name: "Minced beef", quantity: "500g", unsure: true },
    { name: "Frozen pizza", quantity: "2" },
  ],
};
