import { z } from "zod";
import { ingredientName, resolveIngredient } from "./ingredients";
import type { Location } from "./locations";

/** Shapes and the product mapping shared by the scan page and the /api/barcode route. */

export const BarcodeRequestSchema = z.object({ code: z.string().regex(/^\d{8,14}$/) });
export type BarcodeRequest = z.infer<typeof BarcodeRequestSchema>;

/** Keep only the digits a person typed or a scanner read; null if it can't be a barcode. */
export function cleanBarcode(text: string): string | null {
  const digits = text.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 14 ? digits : null;
}

/** The fields asked for from Open Food Facts. */
export const PRODUCT_FIELDS = "product_name,product_name_en,generic_name,generic_name_en,brands,quantity,categories_tags";

export interface OffProduct {
  product_name?: string;
  product_name_en?: string;
  generic_name?: string;
  generic_name_en?: string;
  brands?: string;
  quantity?: string;
  categories_tags?: string[];
}

export interface BarcodeItem {
  code: string;
  /** What to call it in the pantry. */
  name: string;
  /** The product as labelled, with its brand, for showing what was found. */
  product: string;
  ingredientId: string | null;
  quantity: string;
  location: Location;
}

const tagText = (tag: string) => tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " ");

/** Turn an Open Food Facts product into a pantry item, or null if it has no usable name. */
export function productToItem(code: string, p: OffProduct): BarcodeItem | null {
  const label = (p.product_name_en || p.product_name || p.generic_name_en || p.generic_name || "").trim();
  const generic = (p.generic_name_en || p.generic_name || "").trim();
  // Categories run from general to specific ("en:pastas", "en:spaghetti"), so try the most specific first.
  const tags = [...(p.categories_tags ?? [])].reverse();
  const ingredientId =
    (label && resolveIngredient(label)) ||
    (generic && resolveIngredient(generic)) ||
    tags.map((t) => resolveIngredient(tagText(t))).find(Boolean) ||
    null;
  if (!label && !ingredientId) return null;

  const brand = p.brands?.split(",")[0]?.trim() ?? "";
  const product = brand && label && !label.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${label}` : label || ingredientName(ingredientId!);
  // Keep the label when it says what the thing is ("Digestive biscuits"); when only the
  // categories did ("Extra Virgin"), use the everyday name so the pantry reads sensibly.
  const name = label && resolveIngredient(label) === ingredientId ? label : ingredientName(ingredientId!);
  return { code, name, product, ingredientId, quantity: p.quantity?.trim() ?? "", location: storedIn(p.categories_tags ?? [], label) };
}

/** Where a product is usually kept, from its categories and name. */
export function storedIn(tags: string[], label = ""): Location {
  const text = ` ${tags.map(tagText).join(" ")} ${label.toLowerCase()} `;
  if (/\bfrozen\b|\bice creams?\b/.test(text)) return "Freezer";
  if (/\b(chilled|fresh foods?|dairies|dairy|milks?|cheeses?|yogh?urts?|butters?|creams?|meats?|poultry|fishes|fish|seafood|eggs?|hams?|sausages?)\b/.test(text)) {
    // Long-life and tinned versions live in the cupboard.
    if (/\b(uht|long life|canned|tinned|dried|powdered|condensed|evaporated)\b/.test(text)) return "Cupboard";
    return "Fridge";
  }
  return "Cupboard";
}
