import { DISHES, type Dish } from "./dishes";

export interface Equipment {
  id: string;
  name: string;
}

/** Kitchen equipment the app asks about: only what decides whether a dish can be made. */
export const EQUIPMENT: Equipment[] = [
  { id: "hob", name: "Hob or stove" },
  { id: "oven", name: "Oven" },
  { id: "grill", name: "Grill" },
  { id: "microwave", name: "Microwave" },
  { id: "toaster", name: "Toaster" },
  { id: "blender", name: "Blender" },
];

export const ALL_EQUIPMENT = EQUIPMENT.map((e) => e.id);

export const equipmentName = (id: string) => EQUIPMENT.find((e) => e.id === id)?.name ?? id;

/**
 * What each dish needs. Each inner list is "any one of these": toast works with a
 * toaster or a grill. A dish with no entries needs nothing but a knife and a bowl.
 */
export const EQUIPMENT_NEEDED: Record<string, string[][]> = {
  bolognese: [["hob"]],
  "tomato-pasta": [["hob"]],
  "pesto-pasta": [["hob"]],
  "mac-cheese": [["hob"], ["grill", "oven"]],
  carbonara: [["hob"]],
  "tuna-pasta": [["hob"]],
  "chicken-stir-fry": [["hob"]],
  "veg-noodles": [["hob"]],
  "egg-fried-rice": [["hob"]],
  "chicken-curry": [["hob"]],
  "chickpea-curry": [["hob"]],
  chilli: [["hob"]],
  tacos: [["hob"]],
  quesadillas: [["hob"]],
  burritos: [["hob", "microwave"]],
  "flatbread-pizza": [["oven"]],
  omelette: [["hob"]],
  "scrambled-eggs": [["hob"], ["toaster", "grill"]],
  "french-toast": [["hob"]],
  pancakes: [["hob"]],
  porridge: [["hob", "microwave"]],
  "grilled-cheese": [["hob"]],
  blt: [["hob"], ["toaster", "grill"]],
  "avocado-toast": [["toaster", "grill"]],
  "salmon-potatoes": [["oven"]],
  "sausage-mash": [["hob"]],
  "jacket-potato": [["oven", "microwave"]],
  "tray-bake": [["oven"]],
  "greek-salad": [],
  "lentil-soup": [["hob"]],
  "tomato-soup": [["hob"], ["blender"]],
  risotto: [["hob"]],
};

/** What the dish needs that this kitchen lacks: one entry per unmet "any of" group. */
export function missingEquipment(dish: Dish, have: readonly string[] | null): string[][] {
  if (have === null) return []; // Not told yet: assume a fully equipped kitchen.
  return (EQUIPMENT_NEEDED[dish.id] ?? []).filter((anyOf) => !anyOf.some((id) => have.includes(id)));
}

export const canCook = (dish: Dish, have: readonly string[] | null) => missingEquipment(dish, have).length === 0;

/** The dishes this kitchen can cook. */
export const cookableDishes = (have: readonly string[] | null, dishes: Dish[] = DISHES) => dishes.filter((d) => canCook(d, have));

/** "an oven", "a toaster or grill": how to say what is missing. */
export function describeMissing(missing: string[][]): string {
  const article = (name: string) => (/^[aeiou]/i.test(name) ? "an" : "a");
  return missing
    .map((anyOf) => {
      const names = anyOf.map((id) => equipmentName(id).toLowerCase());
      return `${article(names[0])} ${names.join(" or ")}`;
    })
    .join(" and ");
}
