import { ingredientGroup } from "./ingredients";

/**
 * Rough amounts per person for each ingredient, so a recipe and its shopping list can be
 * scaled to how many are eating. The dishes are simple everyday ones, so one typical
 * portion per ingredient is close enough; a specific kind uses its general one's amount.
 */
type Unit = "g" | "ml" | "tsp" | "tbsp" | "" | "clove" | "tin" | "slice" | "rasher" | "fillet" | "sheet" | "stick" | "pack";

const T = (rows: string): Record<string, [number, Unit]> =>
  Object.fromEntries(
    rows
      .trim()
      .split(/\s*;\s*/)
      .filter(Boolean)
      .map((row) => {
        const [id, qty, unit = ""] = row.split(/\s+/);
        return [id, [Number(qty), unit as Unit]];
      }),
  );

const PER_PERSON: Record<string, [number, Unit]> = T(`
  onion 0.5; garlic 1 clove; tomato 1; potato 200 g; carrot 0.5; bell-pepper 0.5; spinach 50 g; lettuce 40 g;
  cucumber 0.25; mushroom 75 g; broccoli 100 g; lemon 0.25; avocado 0.5; ginger 5 g; spring-onion 1; banana 1;
  basil 5 g; courgette 0.5; aubergine 0.5; sweet-potato 200 g; butternut-squash 150 g; cabbage 100 g;
  cauliflower 100 g; celery 1 stick; leek 0.5; green-beans 80 g; apple 1; berries 80 g; lime 0.25; chilli 0.5;
  coriander 5 g; parsley 5 g; mint 5 g; tofu 100 g; parsnip 1; asparagus 80 g; beetroot 1; orange 1;
  pineapple 80 g; mango 0.5; mixed-veg 80 g;
  egg 2; milk 100 ml; butter 15 g; cheese 30 g; mozzarella 60 g; parmesan 10 g; feta 40 g; cream 50 ml;
  yoghurt 60 g; halloumi 60 g; paneer 80 g; cream-cheese 30 g; ricotta 50 g; ice-cream 80 g;
  chicken 150 g; minced-beef 125 g; bacon 2 rasher; sausage 2; salmon 1 fillet; tuna 0.5 tin;
  beef 150 g; steak 1; pork 150 g; lamb 150 g; chorizo 40 g; prawns 100 g; white-fish 1 fillet; ham 2 slice;
  turkey 150 g; salami 30 g; smoked-fish 75 g; smoked-salmon 50 g; sardines 0.5 tin; anchovies 0.25 tin; fish-fingers 4;
  pasta 100 g; rice 75 g; noodles 75 g; bread 2 slice; pitta 1; naan 1; burger-buns 1; lasagne-sheets 3 sheet;
  gnocchi 150 g; couscous 75 g; breadcrumbs 15 g; puff-pastry 0.25 pack; tortilla-chips 40 g; tortilla 2;
  flour 30 g; oats 50 g; oil 1 tbsp; soy-sauce 1 tbsp; canned-tomatoes 0.5 tin; chickpeas 0.5 tin;
  kidney-beans 0.5 tin; black-beans 0.5 tin; lentils 60 g; coconut-milk 0.5 tin; curry-paste 1 tbsp;
  chilli-powder 0.5 tsp; stock 150 ml; sweetcorn 50 g; peas 80 g; mayonnaise 1 tbsp; pesto 2 tbsp; honey 1 tsp;
  sugar 1 tbsp; chocolate 25 g; peanut-butter 1 tbsp; baked-beans 0.5 tin; white-beans 0.5 tin; olives 30 g;
  fish-sauce 1 tsp; vinegar 1 tsp; ketchup 1 tbsp; mustard 1 tsp; cumin 0.5 tsp; paprika 0.5 tsp;
  cinnamon 0.25 tsp; mixed-herbs 0.5 tsp; baking-powder 0.5 tsp; chocolate-spread 1 tbsp; jam 1 tbsp;
  marmalade 1 tbsp; nuts 25 g; tahini 1 tbsp; hot-sauce 1 tsp; bbq-sauce 1 tbsp; tomato-puree 1 tbsp;
  salsa 2 tbsp; quinoa 75 g; bulgur 75 g; barley 60 g; polenta 60 g; miso 1 tbsp; dried-fruit 25 g;
  pizza-base 0.5; yeast 0.5 tsp; cornflour 1 tsp; biscuits 3
`);

/** Ingredients used to taste, with no amount worth scaling. */
const TO_TASTE = new Set(["salt-pepper"]);

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 12;
export const DEFAULT_SERVINGS = 2;

const FRACTIONS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

/** 1.5 -> "1½", 0.25 -> "¼". */
function nice(n: number): string {
  const whole = Math.floor(n);
  const part = FRACTIONS[String(Math.round((n - whole) * 100) / 100)] ?? "";
  return whole === 0 && part ? part : `${whole}${part}`;
}

const roundTo = (n: number, step: number) => Math.max(step, Math.round(n / step) * step);

/** How much of an ingredient to use for a number of people, e.g. "250 g" or "2 cloves"; "" when unknown. */
export function amountFor(id: string, servings: number): string {
  if (TO_TASTE.has(id)) return "to taste";
  const entry = PER_PERSON[id] ?? PER_PERSON[ingredientGroup(id) ?? ""];
  if (!entry) return "";
  const [per, unit] = entry;
  const total = per * servings;
  if (unit === "g" || unit === "ml") {
    const rounded = roundTo(total, total < 50 ? 5 : total < 200 ? 10 : 25);
    if (rounded >= 1000) return `${Math.round(rounded / 100) / 10} ${unit === "g" ? "kg" : "l"}`;
    return `${rounded} ${unit}`;
  }
  if (unit === "tsp" && total >= 3) return `${nice(roundTo(total / 3, 0.5))} tbsp`;
  // Small things are counted in halves or quarters; whole items are rounded up.
  const step = unit === "tsp" || unit === "tbsp" || unit === "tin" || unit === "pack" ? 0.5 : total < 1 ? 0.25 : 0.5;
  const count = unit === "" && total >= 1 ? Math.ceil(total * 2) / 2 : roundTo(total, step);
  if (unit === "" || unit === "tsp" || unit === "tbsp") return `${nice(count)}${unit ? ` ${unit}` : ""}`;
  return `${nice(count)} ${unit}${count > 1 ? "s" : ""}`;
}
