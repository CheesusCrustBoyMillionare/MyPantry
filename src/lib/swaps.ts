import type { Dish } from "./dishes";
import { covers, ingredientName, resolveIngredient } from "./ingredients";

/**
 * Everyday swaps: for an ingredient a dish needs, things that can stand in for it, best
 * first. Only general ids are listed; a specific kind in stock counts for its general one.
 */
export const SWAPS: Record<string, string[]> = {
  cream: ["yoghurt", "cream-cheese", "coconut-milk"],
  yoghurt: ["cream"],
  butter: ["oil"],
  oil: ["butter"],
  onion: ["leek", "spring-onion"],
  "spring-onion": ["onion"],
  leek: ["onion"],
  lemon: ["lime", "vinegar"],
  lime: ["lemon"],
  vinegar: ["lemon"],
  cheese: ["parmesan", "mozzarella", "feta"],
  parmesan: ["cheese"],
  mozzarella: ["cheese"],
  feta: ["halloumi", "cheese"],
  spinach: ["cabbage", "lettuce"],
  coriander: ["parsley"],
  parsley: ["coriander", "basil"],
  basil: ["parsley", "mixed-herbs"],
  breadcrumbs: ["oats", "bread"],
  rice: ["couscous", "quinoa", "bulgur"],
  pasta: ["noodles", "gnocchi"],
  noodles: ["pasta"],
  couscous: ["bulgur", "quinoa", "rice"],
  bulgur: ["couscous", "quinoa"],
  quinoa: ["couscous", "bulgur", "rice"],
  chickpeas: ["white-beans", "kidney-beans", "black-beans"],
  "kidney-beans": ["black-beans", "white-beans", "chickpeas"],
  "black-beans": ["kidney-beans", "white-beans"],
  "white-beans": ["chickpeas", "kidney-beans"],
  lentils: ["chickpeas"],
  chicken: ["turkey", "pork", "tofu"],
  turkey: ["chicken"],
  beef: ["lamb", "pork"],
  pork: ["chicken", "beef"],
  lamb: ["beef"],
  "minced-beef": ["lentils"],
  prawns: ["white-fish", "chicken"],
  "white-fish": ["salmon", "prawns"],
  salmon: ["white-fish"],
  bacon: ["ham", "chorizo"],
  chorizo: ["bacon", "salami"],
  ham: ["bacon"],
  sugar: ["honey"],
  honey: ["sugar"],
  "soy-sauce": ["fish-sauce", "miso"],
  "fish-sauce": ["soy-sauce"],
  "tomato-puree": ["canned-tomatoes", "ketchup"],
  "canned-tomatoes": ["tomato"],
  tomato: ["canned-tomatoes"],
  "curry-paste": ["chilli-powder"],
  "coconut-milk": ["cream", "yoghurt"],
  mayonnaise: ["yoghurt"],
  "sweet-potato": ["potato", "butternut-squash"],
  potato: ["sweet-potato"],
  "butternut-squash": ["sweet-potato"],
  courgette: ["aubergine"],
  aubergine: ["courgette"],
  "green-beans": ["peas", "broccoli"],
  peas: ["green-beans", "sweetcorn"],
  broccoli: ["green-beans", "cauliflower"],
  cauliflower: ["broccoli"],
  bread: ["pitta", "tortilla", "naan"],
  pitta: ["tortilla", "naan"],
  tortilla: ["pitta"],
  naan: ["pitta", "tortilla"],
  paprika: ["chilli-powder"],
};

export interface Swap {
  /** The ingredient the dish asks for. */
  need: string;
  /** What is in stock to use instead. */
  use: string;
}

/**
 * For each missing ingredient of a dish that something in stock can stand in for, the swap.
 * `stock` is from stockFrom (it holds general ids for specific kinds); `avoided` keeps the
 * person's diet out of the suggestions.
 */
export function swapsFor(dish: Dish, stock: Set<string>, avoided: Set<string> = new Set()): Swap[] {
  return dish.needs
    .filter((need) => !stock.has(need))
    .flatMap((need) => {
      const use = SWAPS[need]?.find((alt) => stock.has(alt) && !avoided.has(alt) && !dish.needs.includes(alt));
      return use ? [{ need, use }] : [];
    });
}

/** What to call a swap: the pantry item it is ("cheddar"), else the ingredient's name. */
export function swapName(use: string, pantryNames: string[]): string {
  const item = pantryNames.find((name) => {
    const id = resolveIngredient(name);
    return id !== null && covers(id, use);
  });
  return (item ?? ingredientName(use)).toLowerCase();
}
