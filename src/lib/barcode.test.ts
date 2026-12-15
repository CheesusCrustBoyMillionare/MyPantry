import { describe, expect, it } from "vitest";
import { cleanBarcode, productToItem, storedIn } from "./barcode";

describe("cleanBarcode", () => {
  it("keeps the digits of a real-length code", () => {
    expect(cleanBarcode(" 5 000112 637922 ")).toBe("5000112637922");
    expect(cleanBarcode("1234")).toBeNull();
    expect(cleanBarcode("123456789012345")).toBeNull();
  });
});

describe("productToItem", () => {
  it("keeps the label as the name and adds the brand to the product", () => {
    const item = productToItem("8076800195057", {
      product_name: "Spaghetti n.5",
      brands: "Barilla,Barilla Group",
      quantity: "500 g",
      categories_tags: ["en:plant-based-foods", "en:cereals-and-their-products", "en:pastas", "en:spaghetti"],
    });
    expect(item).toEqual({
      code: "8076800195057",
      name: "Spaghetti n.5",
      product: "Barilla Spaghetti n.5",
      ingredientId: "spaghetti",
      quantity: "500 g",
      location: "Cupboard",
    });
  });

  it("falls back to the categories when the name does not say what it is", () => {
    const item = productToItem("1", { product_name: "Extra Virgin", categories_tags: ["en:fats", "en:vegetable-oils", "en:olive-oils"] });
    expect(item?.ingredientId).toBe("olive-oil");
    expect(item?.name).toBe("Olive oil");
  });

  it("keeps a product under its own name, known or not", () => {
    const item = productToItem("2", { product_name: "Digestive biscuits", brands: "McVitie's" });
    expect(item).toMatchObject({ name: "Digestive biscuits", product: "McVitie's Digestive biscuits", ingredientId: "biscuits" });
    const odd = productToItem("3", { product_name: "Fizzy cola" });
    expect(odd).toMatchObject({ name: "Fizzy cola", ingredientId: null, location: "Cupboard" });
  });

  it("gives up when there is nothing to go on", () => {
    expect(productToItem("4", {})).toBeNull();
  });
});

describe("storedIn", () => {
  it("puts chilled food in the fridge and frozen food in the freezer", () => {
    expect(storedIn(["en:dairies", "en:milks", "en:semi-skimmed-milks"])).toBe("Fridge");
    expect(storedIn(["en:frozen-foods", "en:frozen-vegetables"])).toBe("Freezer");
    expect(storedIn(["en:dairies", "en:milks", "en:uht-milks"])).toBe("Cupboard");
    expect(storedIn(["en:seafood", "en:canned-fishes"])).toBe("Cupboard");
    expect(storedIn([], "Fresh chicken thighs")).toBe("Cupboard");
    expect(storedIn(["en:meats", "en:poultries"])).toBe("Fridge");
  });
});
