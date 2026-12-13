import { DISHES, type Dish } from "./dishes";

export interface Equipment {
  id: string;
  name: string;
  /** Other names people search for it by. */
  aliases?: string[];
  /** Recipes depend on it, so it is always shown and assumed owned until the person says otherwise. */
  core?: boolean;
}

/** Kitchen equipment people can say they own. Only the core items decide which dishes can be made. */
export const EQUIPMENT: Equipment[] = [
  { id: "hob", name: "Hob or stove", aliases: ["stove", "cooker", "cooktop", "burner", "range", "induction", "gas ring"], core: true },
  { id: "oven", name: "Oven", aliases: ["cooker", "range", "fan oven"], core: true },
  { id: "grill", name: "Grill", aliases: ["broiler", "salamander"], core: true },
  { id: "microwave", name: "Microwave", core: true },
  { id: "toaster", name: "Toaster", core: true },
  { id: "blender", name: "Blender", aliases: ["hand blender", "stick blender", "immersion blender", "smoothie maker", "liquidiser"], core: true },
  { id: "air-fryer", name: "Air fryer" },
  { id: "slow-cooker", name: "Slow cooker", aliases: ["crock pot", "crockpot"] },
  { id: "pressure-cooker", name: "Pressure cooker", aliases: ["instant pot", "multicooker", "multi cooker"] },
  { id: "rice-cooker", name: "Rice cooker" },
  { id: "food-processor", name: "Food processor", aliases: ["chopper", "magimix"] },
  { id: "stand-mixer", name: "Stand mixer", aliases: ["kitchenaid", "kenwood chef"] },
  { id: "hand-mixer", name: "Hand mixer", aliases: ["electric whisk", "whisk"] },
  { id: "kettle", name: "Kettle" },
  { id: "frying-pan", name: "Frying pan", aliases: ["skillet", "fry pan", "non stick pan"] },
  { id: "saucepan", name: "Saucepan", aliases: ["pot", "pan", "stock pot"] },
  { id: "wok", name: "Wok" },
  { id: "casserole", name: "Casserole dish", aliases: ["dutch oven", "cast iron pot", "le creuset"] },
  { id: "baking-tray", name: "Baking tray", aliases: ["baking sheet", "sheet pan", "roasting tin", "roasting pan", "tray"] },
  { id: "cake-tin", name: "Cake tin", aliases: ["loaf tin", "muffin tin", "baking tin"] },
  { id: "steamer", name: "Steamer", aliases: ["steaming basket"] },
  { id: "sandwich-toaster", name: "Sandwich toaster", aliases: ["toastie maker", "panini press", "sandwich maker"] },
  { id: "waffle-maker", name: "Waffle maker", aliases: ["waffle iron"] },
  { id: "bread-maker", name: "Bread maker", aliases: ["bread machine"] },
  { id: "barbecue", name: "Barbecue", aliases: ["bbq", "grill outdoor"] },
  { id: "kitchen-scales", name: "Kitchen scales", aliases: ["scale", "weighing scales"] },
];

/** Equipment assumed owned until the person says otherwise. */
export const CORE_EQUIPMENT = EQUIPMENT.filter((e) => e.core).map((e) => e.id);

/** Equipment whose name or other names contain what was typed (case and spacing ignored). */
export function searchEquipment(query: string): Equipment[] {
  const clean = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const q = clean(query);
  if (!q) return EQUIPMENT;
  return EQUIPMENT.filter((e) => [e.name, ...(e.aliases ?? [])].some((n) => clean(n).includes(q)));
}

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
