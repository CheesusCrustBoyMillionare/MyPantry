import { DISHES, type Dish } from "./dishes";

export interface Equipment {
  id: string;
  name: string;
  /** Other names people search for it by. */
  aliases?: string[];
}

/** Kitchen equipment people can say they own. Dishes say which of it they need in EQUIPMENT_NEEDED. */
export const EQUIPMENT: Equipment[] = [
  { id: "hob", name: "Hob or stove", aliases: ["stove", "cooker", "cooktop", "burner", "range", "induction", "gas ring"] },
  { id: "oven", name: "Oven", aliases: ["cooker", "range", "fan oven"] },
  { id: "grill", name: "Grill", aliases: ["broiler", "salamander"] },
  { id: "microwave", name: "Microwave" },
  { id: "toaster", name: "Toaster" },
  { id: "blender", name: "Blender", aliases: ["hand blender", "stick blender", "immersion blender", "smoothie maker", "liquidiser"] },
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
].sort((a, b) => a.name.localeCompare(b.name));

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
  shakshuka: [["hob"]],
  "breakfast-burrito": [["hob"]],
  "full-english": [["hob"]],
  "yoghurt-bowl": [],
  "huevos-rancheros": [["hob"]],
  smoothie: [["blender"]],
  "beans-on-toast": [["hob",  "microwave"],  ["toaster",  "grill"]],
  lasagne: [["hob"],  ["oven"]],
  arrabbiata: [["hob"]],
  "aglio-olio": [["hob"]],
  "sausage-pasta-bake": [["hob"],  ["oven"]],
  "gnocchi-tomato": [["hob"]],
  "mushroom-pasta": [["hob"]],
  "prawn-linguine": [["hob"]],
  "courgette-pasta": [["hob"]],
  "pad-thai": [["hob"]],
  ramen: [["hob"]],
  "teriyaki-salmon": [["hob"]],
  paella: [["hob"]],
  jambalaya: [["hob"]],
  bibimbap: [["hob"]],
  "nasi-goreng": [["hob"]],
  "chow-mein": [["hob"]],
  "sweet-sour-chicken": [["hob"]],
  bulgogi: [["hob"]],
  "tofu-broccoli": [["hob"]],
  pho: [["hob"]],
  "green-curry": [["hob"]],
  "katsu-curry": [["hob"]],
  dal: [["hob"]],
  "butter-chicken": [["hob"]],
  "saag-paneer": [["hob"]],
  "lamb-tagine": [["hob"]],
  "beef-stew": [["hob",  "oven"]],
  ratatouille: [["hob"]],
  "sweet-potato-curry": [["hob"]],
  goulash: [["hob"]],
  "bean-chilli": [["hob"]],
  minestrone: [["hob"]],
  "leek-potato-soup": [["hob"],  ["blender"]],
  "squash-soup": [["hob"],  ["blender"]],
  "chicken-noodle-soup": [["hob"]],
  "tom-kha": [["hob"]],
  "french-onion-soup": [["hob"],  ["grill",  "oven"]],
  gazpacho: [["blender"]],
  "caesar-salad": [["hob",  "grill",  "oven"]],
  caprese: [],
  "couscous-salad": [["kettle",  "hob",  "microwave"]],
  nicoise: [["hob"]],
  "halloumi-salad": [["hob",  "grill"]],
  "thai-beef-salad": [["hob",  "grill"]],
  fattoush: [["toaster",  "grill",  "oven"]],
  "falafel-wraps": [["hob"],  ["food-processor",  "blender"]],
  shawarma: [["hob",  "grill",  "oven"]],
  "banh-mi": [["hob",  "grill"]],
  "tuna-melt": [["grill",  "oven",  "sandwich-toaster"]],
  "pulled-pork": [["oven",  "slow-cooker"]],
  "roast-chicken": [["oven"],  ["hob"]],
  "shepherds-pie": [["hob"],  ["oven"]],
  "fish-pie": [["hob"],  ["oven"]],
  "toad-in-the-hole": [["oven"]],
  enchiladas: [["hob"],  ["oven"]],
  moussaka: [["hob"],  ["oven"]],
  quiche: [["oven"]],
  "cauliflower-cheese": [["hob"],  ["oven",  "grill"]],
  "loaded-sweet-potato": [["oven",  "microwave"]],
  "homemade-pizza": [["oven"]],
  "jerk-chicken": [["oven",  "grill",  "barbecue"],  ["hob"]],
  cheeseburgers: [["hob",  "grill",  "barbecue"]],
  "lamb-kofta": [["grill",  "hob",  "barbecue"]],
  "pork-chops-apple": [["hob"]],
  "steak-chips": [["hob"],  ["oven",  "air-fryer"]],
  "fish-chips": [["hob"],  ["oven",  "air-fryer"]],
  "fish-tacos": [["hob",  "grill"]],
  fajitas: [["hob"]],
  satay: [["grill",  "hob",  "barbecue"]],
  "chicken-tikka": [["grill",  "oven",  "barbecue"]],
  schnitzel: [["hob"]],
  "spanish-omelette": [["hob"]],
  gambas: [["hob"]],
  "patatas-bravas": [["oven",  "air-fryer"],  ["hob"]],
  "sausage-rolls": [["oven"]],
  nachos: [["oven",  "grill",  "microwave"]],
  hummus: [["blender",  "food-processor"]],
  guacamole: [],
  bruschetta: [["toaster",  "grill",  "oven"]],
  "onion-bhajis": [["hob"]],
  "apple-crumble": [["oven"]],
  brownies: [["oven"]],
  "banana-bread": [["oven"]],
  "rice-pudding": [["hob"]],
  cookies: [["oven"]],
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
