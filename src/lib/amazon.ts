import { resolveIngredient } from "./ingredients";

export interface AmazonStore {
  id: string;
  name: string;
  host: string;
  /** Whether the store uses US food words (zucchini, cilantro) rather than UK ones. */
  usWords: boolean;
  /** What the store calls its cart. */
  cart: string;
}

export const AMAZON_STORES: AmazonStore[] = [
  { id: "com", name: "Amazon.com (US)", host: "www.amazon.com", usWords: true, cart: "cart" },
  { id: "co.uk", name: "Amazon.co.uk (UK)", host: "www.amazon.co.uk", usWords: false, cart: "basket" },
  { id: "ca", name: "Amazon.ca (Canada)", host: "www.amazon.ca", usWords: true, cart: "cart" },
  { id: "com.au", name: "Amazon.com.au (Australia)", host: "www.amazon.com.au", usWords: false, cart: "cart" },
];

export const DEFAULT_AMAZON_STORE = "com";

export const amazonStore = (id: string | undefined): AmazonStore =>
  AMAZON_STORES.find((s) => s.id === id) ?? AMAZON_STORES.find((s) => s.id === DEFAULT_AMAZON_STORE)!;

/** What to search for on a US or Canadian store, where the app's UK names would find the wrong things. */
const US_NAMES: Record<string, string> = {
  "canned-tomatoes": "canned diced tomatoes",
  courgette: "zucchini",
  aubergine: "eggplant",
  coriander: "cilantro",
  "minced-beef": "ground beef",
  "spring-onion": "green onions",
  prawns: "shrimp",
  tuna: "canned tuna",
  "chilli-powder": "chili powder",
  chilli: "fresh chili peppers",
  sweetcorn: "canned corn",
  stock: "broth",
  pitta: "pita bread",
  yoghurt: "yogurt",
  "lasagne-sheets": "lasagna noodles",
  "white-beans": "cannellini beans",
  "burger-buns": "hamburger buns",
  "mixed-herbs": "dried italian seasoning",
  "white-fish": "cod fillets",
  "puff-pastry": "puff pastry",
  "tortilla-chips": "tortilla chips",
  "baked-beans": "baked beans",
  "bell-pepper": "bell peppers",
};

/** The words to search Amazon for: the item as written, or its local name on a US-style store. */
export function amazonSearchTerm(itemName: string, store: AmazonStore): string {
  const id = resolveIngredient(itemName);
  return (store.usWords && id && US_NAMES[id]) || itemName.trim();
}

/** Amazon's grocery search for one shopping-list item. */
export const amazonSearchUrl = (itemName: string, store: AmazonStore) =>
  `https://${store.host}/s?k=${encodeURIComponent(amazonSearchTerm(itemName, store))}&i=grocery`;
