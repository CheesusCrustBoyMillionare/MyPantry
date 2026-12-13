export type Category = "Produce" | "Dairy & eggs" | "Meat & fish" | "Cupboard";

export interface Ingredient {
  id: string;
  name: string;
  category: Category;
  /** Other names people (or the photo scan) might use for the same thing. */
  aliases?: string[];
}

const def = (
  category: Category,
  rows: Array<[id: string, name: string, aliases?: string[]]>,
): Ingredient[] => rows.map(([id, name, aliases]) => ({ id, name, category, aliases }));

export const INGREDIENTS: Ingredient[] = [
  ...def("Produce", [
    ["onion", "Onions", ["red onion", "white onion", "brown onion", "shallot"]],
    ["garlic", "Garlic", ["garlic clove", "garlic bulb"]],
    ["tomato", "Tomatoes", ["cherry tomato", "fresh tomato", "plum tomato"]],
    ["potato", "Potatoes", ["baking potato", "new potato"]],
    ["carrot", "Carrots"],
    ["bell-pepper", "Bell peppers", ["pepper", "red pepper", "green pepper", "yellow pepper", "capsicum"]],
    ["spinach", "Spinach", ["baby spinach"]],
    ["lettuce", "Lettuce", ["salad leaves", "romaine", "iceberg"]],
    ["cucumber", "Cucumber"],
    ["mushroom", "Mushrooms"],
    ["broccoli", "Broccoli"],
    ["lemon", "Lemons"],
    ["avocado", "Avocados"],
    ["ginger", "Ginger", ["fresh ginger", "root ginger"]],
    ["spring-onion", "Spring onions", ["scallion", "green onion"]],
    ["banana", "Bananas"],
    ["basil", "Basil", ["fresh basil"]],
    ["courgette", "Courgettes", ["zucchini"]],
    ["aubergine", "Aubergines", ["eggplant"]],
    ["sweet-potato", "Sweet potatoes", ["yam"]],
    ["butternut-squash", "Butternut squash", ["squash", "pumpkin"]],
    ["cabbage", "Cabbage", ["white cabbage", "red cabbage", "savoy cabbage", "coleslaw mix"]],
    ["cauliflower", "Cauliflower"],
    ["celery", "Celery"],
    ["leek", "Leeks"],
    ["green-beans", "Green beans", ["fine beans", "runner beans", "string beans"]],
    ["apple", "Apples", ["bramley apple", "cooking apple"]],
    ["berries", "Berries", ["strawberry", "raspberry", "blueberry", "blackberry", "mixed berries", "frozen berries"]],
    ["lime", "Limes"],
    ["chilli", "Fresh chillies", ["red chilli", "green chilli", "jalapeno", "chilli pepper", "chili pepper", "bird eye chilli"]],
    ["coriander", "Coriander", ["cilantro", "fresh coriander"]],
    ["parsley", "Parsley", ["flat leaf parsley"]],
    ["mint", "Mint", ["fresh mint"]],
    ["tofu", "Tofu", ["firm tofu", "silken tofu"]],
  ]),
  ...def("Dairy & eggs", [
    ["egg", "Eggs"],
    ["milk", "Milk", ["whole milk", "semi skimmed milk", "skimmed milk", "oat milk"]],
    ["butter", "Butter", ["margarine"]],
    ["cheese", "Cheese", ["cheddar", "cheddar cheese", "grated cheese", "shredded cheese"]],
    ["mozzarella", "Mozzarella"],
    ["parmesan", "Parmesan", ["parmigiano", "grana padano"]],
    ["feta", "Feta"],
    ["cream", "Cream", ["double cream", "single cream", "heavy cream", "whipping cream"]],
    ["yoghurt", "Yoghurt", ["yogurt", "greek yoghurt", "greek yogurt", "natural yoghurt", "plain yogurt", "sour cream", "creme fraiche"]],
    ["halloumi", "Halloumi"],
    ["paneer", "Paneer"],
  ]),
  ...def("Meat & fish", [
    ["chicken", "Chicken", ["chicken breast", "chicken thigh", "chicken fillet"]],
    ["minced-beef", "Minced beef", ["ground beef", "beef mince", "mince"]],
    ["bacon", "Bacon", ["pancetta", "lardons"]],
    ["sausage", "Sausages"],
    ["salmon", "Salmon", ["salmon fillet"]],
    ["tuna", "Tinned tuna", ["tuna", "canned tuna", "tuna steak"]],
    ["beef", "Beef steak", ["steak", "beef", "diced beef", "stewing beef", "braising steak", "sirloin", "rump steak", "frying steak"]],
    ["pork", "Pork", ["pork chop", "pork loin", "pork shoulder", "pork mince", "minced pork", "pork belly"]],
    ["lamb", "Lamb", ["lamb chop", "lamb mince", "minced lamb", "lamb shoulder", "diced lamb", "leg of lamb"]],
    ["chorizo", "Chorizo"],
    ["prawns", "Prawns", ["shrimp", "king prawn", "tiger prawn"]],
    ["white-fish", "White fish", ["cod", "haddock", "pollock", "hake", "basa", "fish fillet", "white fish fillet"]],
  ]),
  ...def("Cupboard", [
    ["pasta", "Pasta", ["spaghetti", "penne", "fusilli", "macaroni", "linguine", "tagliatelle"]],
    ["rice", "Rice", ["basmati rice", "long grain rice", "jasmine rice", "risotto rice", "arborio rice"]],
    ["noodles", "Noodles", ["egg noodle", "rice noodle", "ramen", "udon"]],
    ["bread", "Bread", ["loaf", "sliced bread", "sourdough", "toast", "baguette", "ciabatta"]],
    ["pitta", "Pitta bread", ["pitta", "pita", "pita bread", "flatbread"]],
    ["naan", "Naan bread", ["naan", "nan bread"]],
    ["burger-buns", "Burger buns", ["burger bun", "bread roll", "brioche bun", "bap", "hot dog roll"]],
    ["lasagne-sheets", "Lasagne sheets", ["lasagne", "lasagna", "lasagna sheet"]],
    ["gnocchi", "Gnocchi"],
    ["couscous", "Couscous", ["cous cous", "bulgur wheat"]],
    ["breadcrumbs", "Breadcrumbs", ["panko", "dried breadcrumbs"]],
    ["puff-pastry", "Pastry", ["puff pastry", "shortcrust pastry", "ready rolled pastry", "pastry sheet"]],
    ["tortilla-chips", "Tortilla chips", ["nachos", "corn chips"]],
    ["tortilla", "Tortilla wraps", ["tortilla", "wrap", "flour tortilla"]],
    ["flour", "Flour", ["plain flour", "all purpose flour", "self raising flour"]],
    ["oats", "Oats", ["porridge oats", "rolled oats"]],
    ["oil", "Cooking oil", ["oil", "olive oil", "vegetable oil", "sunflower oil", "rapeseed oil"]],
    ["soy-sauce", "Soy sauce"],
    ["canned-tomatoes", "Tinned tomatoes", ["canned tomato", "chopped tomato", "tinned tomato", "passata", "tomato sauce"]],
    ["chickpeas", "Chickpeas", ["garbanzo bean"]],
    ["kidney-beans", "Kidney beans"],
    ["black-beans", "Black beans"],
    ["lentils", "Lentils", ["red lentil", "green lentil"]],
    ["coconut-milk", "Coconut milk"],
    ["curry-paste", "Curry paste", ["curry powder", "curry sauce"]],
    ["chilli-powder", "Chilli powder", ["chili powder", "chilli flakes", "chili flakes"]],
    ["stock", "Stock", ["stock cube", "chicken stock", "vegetable stock", "beef stock", "broth", "bouillon"]],
    ["sweetcorn", "Sweetcorn", ["corn", "tinned sweetcorn"]],
    ["peas", "Peas", ["frozen peas", "garden peas"]],
    ["mayonnaise", "Mayonnaise", ["mayo"]],
    ["pesto", "Pesto"],
    ["honey", "Honey", ["maple syrup", "golden syrup"]],
    ["sugar", "Sugar", ["caster sugar", "granulated sugar", "brown sugar", "icing sugar"]],
    ["chocolate", "Chocolate", ["dark chocolate", "milk chocolate", "chocolate chips", "cocoa", "cocoa powder"]],
    ["peanut-butter", "Peanut butter"],
    ["baked-beans", "Baked beans", ["beans in tomato sauce"]],
    ["white-beans", "White beans", ["cannellini beans", "butter beans", "haricot beans", "borlotti beans"]],
    ["olives", "Olives", ["black olives", "green olives", "kalamata olives"]],
    ["fish-sauce", "Fish sauce", ["nam pla"]],
    ["vinegar", "Vinegar", ["white wine vinegar", "red wine vinegar", "cider vinegar", "rice vinegar", "balsamic vinegar", "malt vinegar"]],
    ["ketchup", "Ketchup", ["tomato ketchup"]],
    ["mustard", "Mustard", ["dijon mustard", "english mustard", "wholegrain mustard"]],
    ["cumin", "Cumin", ["ground cumin", "cumin seeds"]],
    ["paprika", "Paprika", ["smoked paprika", "sweet paprika"]],
    ["cinnamon", "Cinnamon", ["ground cinnamon", "cinnamon stick"]],
    ["mixed-herbs", "Dried herbs", ["mixed herbs", "dried herbs", "oregano", "thyme", "rosemary", "italian herbs"]],
  ]),
];

const BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));

export const ingredientName = (id: string): string => BY_ID.get(id)?.name ?? id;
export const isIngredientId = (id: string): boolean => BY_ID.has(id);
export const ingredientCategory = (id: string): Category | undefined => BY_ID.get(id)?.category;

/** Lowercase, letters only, crude singular: "Cherry Tomatoes!" -> "cherry tomato". */
export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 ? w.replace(/(oes|ies)$/, (m) => (m === "ies" ? "y" : "o")).replace(/([^s])s$/, "$1") : w))
    .join(" ");
}

const TERMS: Array<{ term: string; id: string }> = INGREDIENTS.flatMap((i) =>
  [i.name, i.id.replace(/-/g, " "), ...(i.aliases ?? [])].map((t) => ({ term: normalise(t), id: i.id })),
).sort((a, b) => b.term.length - a.term.length);

/**
 * Map free text to a known ingredient, or null. The longest matching term
 * wins, so "coconut milk" is not mistaken for "milk".
 */
export function resolveIngredient(text: string): string | null {
  const padded = ` ${normalise(text)} `;
  if (padded.trim() === "") return null;
  return TERMS.find(({ term }) => padded.includes(` ${term} `))?.id ?? null;
}
