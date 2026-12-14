import { describe, expect, it } from "vitest";
import { CUISINES, DISHES, KINDS } from "./dishes";
import { INGREDIENTS, isIngredientId, resolveIngredient } from "./ingredients";
import { planShopping, stockFrom, whatCanIMake } from "./planner";

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Assumed to be in every kitchen, so a dish never lists them. It exists only so "black pepper" is not read as bell peppers. */
const ASSUMED = ["salt-pepper"];

describe("ingredient vocabulary", () => {
  it("has unique kebab-case ids and unique names", () => {
    const ids = INGREDIENTS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(KEBAB);
    const names = INGREDIENTS.map((i) => i.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it("resolves every name, id and alias back to its own ingredient", () => {
    // Catches an alias that a longer term from another ingredient would silently shadow.
    const wrong: string[] = [];
    for (const ing of INGREDIENTS) {
      for (const term of [ing.name, ing.id.replace(/-/g, " "), ...(ing.aliases ?? [])]) {
        const got = resolveIngredient(term);
        if (got !== ing.id) wrong.push(`"${term}" -> ${got} (wanted ${ing.id})`);
      }
    }
    expect(wrong).toEqual([]);
  });

  // The cases where a naive word match picks the wrong thing: a shorter ingredient hiding inside a longer
  // product name, or a product name with another ingredient's name in it.
  it.each([
    ["black pepper", "salt-pepper"],
    ["sea salt", "salt-pepper"],
    ["red pepper", "bell-pepper"],
    ["cayenne pepper", "cayenne"],
    ["red chillies", "chilli"],
    ["chilli flakes", "chilli-flakes"],
    ["feta cheese", "feta"],
    ["grated mozzarella", "mozzarella"],
    ["cream cheese", "cream-cheese"],
    ["double cream", "double-cream"],
    ["soured cream", "sour-cream"],
    ["Ben & Jerry's ice cream", "ice-cream"],
    ["natural yogurt", "natural-yoghurt"],
    ["oat drink", "oat-milk"],
    ["almond milk", "almond-milk"],
    ["peanut butter", "peanut-butter"],
    ["unsalted butter", "butter"],
    ["chocolate spread", "chocolate-spread"],
    ["dark chocolate", "dark-chocolate"],
    ["hot chocolate", "cocoa"],
    ["sweet potatoes", "sweet-potato"],
    ["new potatoes", "potato"],
    ["butternut squash", "butternut-squash"],
    ["butter beans", "butter-beans"],
    ["Heinz baked beans", "baked-beans"],
    ["chopped tomatoes", "canned-tomatoes"],
    ["tomato puree", "tomato-puree"],
    ["tomato ketchup", "ketchup"],
    ["smoked salmon", "smoked-salmon"],
    ["salmon fillets", "salmon"],
    ["smoked haddock", "smoked-fish"],
    ["tuna steak", "tuna"],
    ["sardines in tomato sauce", "sardines"],
    ["king prawns", "prawns"],
    ["beef mince", "minced-beef"],
    ["pork sausages", "sausage"],
    ["rice noodles", "rice-noodles"],
    ["lasagne sheets", "lasagne-sheets"],
    ["tortilla wraps", "tortilla"],
    ["tortilla chips", "tortilla-chips"],
    ["pitta bread", "pitta"],
    ["naan bread", "naan"],
    ["burger buns", "burger-buns"],
    ["self raising flour", "self-raising-flour"],
    ["cornflour", "cornflour"],
    ["spring onions", "spring-onion"],
    ["baby spinach", "spinach"],
  ])("%s -> %s", (text, id) => expect(resolveIngredient(text)).toBe(id));

  it("does not claim things that are not food", () => {
    for (const text of ["washing up liquid", "kitchen roll", "dishwasher tablets"]) expect(resolveIngredient(text)).toBeNull();
  });
});

describe("dish catalog", () => {
  it("has kebab-case ids that are unique, and unique names", () => {
    for (const d of DISHES) expect(d.id).toMatch(KEBAB);
    expect(new Set(DISHES.map((d) => d.id)).size).toBe(DISHES.length);
    const names = DISHES.map((d) => d.name.trim().toLowerCase());
    expect(new Set(names).size).toBe(DISHES.length);
  });

  it("gives every dish a name, emoji, method and a sensible time", () => {
    for (const d of DISHES) {
      expect(d.name.trim(), d.id).not.toBe("");
      expect(d.emoji.trim(), d.id).not.toBe("");
      expect(d.method.trim(), d.id).not.toBe("");
      expect(Number.isInteger(d.minutes) && d.minutes > 0 && d.minutes <= 480, `${d.id}: ${d.minutes} minutes`).toBe(true);
    }
  });

  it("gives every dish a known cuisine and kind of meal", () => {
    for (const d of DISHES) {
      expect(CUISINES, `${d.id}: ${d.cuisine}`).toContain(d.cuisine);
      expect(KINDS, `${d.id}: ${d.kind}`).toContain(d.kind);
    }
  });

  it("needs something, names each ingredient once, and keeps optional extras apart from needs", () => {
    for (const d of DISHES) {
      expect(d.needs.length, `${d.id} needs nothing, so it would always be makeable`).toBeGreaterThan(0);
      expect(new Set(d.needs).size, `${d.id}: duplicate need`).toBe(d.needs.length);
      const optional = d.optional ?? [];
      expect(new Set(optional).size, `${d.id}: duplicate optional`).toBe(optional.length);
      expect(
        optional.filter((id) => d.needs.includes(id)),
        `${d.id}: optional repeats a need`,
      ).toEqual([]);
      for (const id of [...d.needs, ...optional]) expect(isIngredientId(id), `${d.id}: unknown ingredient ${id}`).toBe(true);
    }
  });

  it("never lists the assumed staples", () => {
    for (const d of DISHES) {
      for (const id of ASSUMED) expect([...d.needs, ...(d.optional ?? [])], d.id).not.toContain(id);
    }
  });
});

describe("the real catalog in use", () => {
  const staples = ["pasta", "rice", "bread", "egg", "milk", "butter", "oil", "flour", "onion", "garlic", "potato", "tomato", "cheese"];

  it("offers nothing to make from an empty kitchen", () => {
    expect(whatCanIMake(new Set(), {}).filter((o) => o.missing.length === 0)).toEqual([]);
  });

  it("offers plenty from a stocked one, and the list is ordered by how little is missing", () => {
    const options = whatCanIMake(stockFrom(staples), {});
    const ready = options.filter((o) => o.missing.length === 0);
    expect(ready.length).toBeGreaterThan(10);
    const missing = options.map((o) => o.missing.length);
    expect(missing).toEqual([...missing].sort((a, b) => a - b));
  });

  it("plans a shopping trip that unlocks every liked dish it fits", () => {
    const likes = Object.fromEntries(DISHES.slice(0, 40).map((d) => [d.id, "like" as const]));
    const plan = planShopping(stockFrom(staples), likes, 10);
    expect(plan.items.length).toBeLessThanOrEqual(10);
    for (const item of plan.items) expect(isIngredientId(item.ingredientId)).toBe(true);
    const have = new Set([...stockFrom(staples), ...plan.items.map((i) => i.ingredientId)]);
    for (const d of plan.unlocked) expect(d.needs.every((id) => have.has(id)), d.id).toBe(true);
  });
});
