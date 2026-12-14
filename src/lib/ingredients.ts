export type Category = "Produce" | "Dairy & eggs" | "Meat & fish" | "Cupboard";

export interface Ingredient {
  id: string;
  name: string;
  category: Category;
  /** Other names people (or the photo scan) might use for the same thing. */
  aliases?: string[];
  /** For a specific kind, the general ingredient it is one of ("olive-oil" is a kind of "oil"). */
  group?: string;
}

const def = (
  category: Category,
  rows: Array<[id: string, name: string, aliases?: string[]]>,
): Ingredient[] => rows.map(([id, name, aliases]) => ({ id, name, category, aliases }));

const GENERAL: Ingredient[] = [
  ...def("Produce", [
    ["onion", "Onions", ["brown onion", "white onion", "yellow onion"]],
    ["garlic", "Garlic", ["garlic clove", "garlic bulb"]],
    ["tomato", "Tomatoes", ["cherry tomato", "fresh tomato", "plum tomato"]],
    ["potato", "Potatoes", ["baking potato", "new potato"]],
    ["carrot", "Carrots"],
    ["bell-pepper", "Bell peppers", ["pepper", "red pepper", "green pepper", "yellow pepper", "capsicum"]],
    ["spinach", "Spinach", ["baby spinach", "kale", "chard", "spring greens", "pak choi", "bok choy"]],
    ["lettuce", "Lettuce", ["salad leaves", "romaine", "iceberg", "little gem", "rocket", "mixed salad"]],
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
    ["butternut-squash", "Butternut squash", ["squash", "pumpkin", "butternut"]],
    ["cabbage", "Cabbage", ["white cabbage", "red cabbage", "savoy cabbage", "coleslaw mix"]],
    ["cauliflower", "Cauliflower"],
    ["celery", "Celery"],
    ["leek", "Leeks"],
    ["green-beans", "Green beans", ["fine beans", "runner beans", "string beans", "french beans"]],
    ["apple", "Apples", ["bramley apple", "cooking apple"]],
    ["berries", "Berries", ["mixed berries", "frozen berries", "summer fruits"]],
    ["lime", "Limes"],
    ["chilli", "Fresh chillies", ["red chilli", "green chilli", "jalapeno", "chilli pepper", "chili pepper", "bird eye chilli", "chillies", "chili", "chilies"]],
    ["coriander", "Coriander", ["cilantro", "fresh coriander"]],
    ["parsley", "Parsley", ["flat leaf parsley"]],
    ["mint", "Mint", ["fresh mint"]],
    ["tofu", "Tofu", ["firm tofu", "silken tofu", "bean curd"]],
    ["parsnip", "Parsnips"],
    ["asparagus", "Asparagus"],
    ["beetroot", "Beetroot", ["beet"]],
    ["orange", "Oranges", ["satsuma", "clementine", "mandarin", "tangerine"]],
    ["pineapple", "Pineapple", ["tinned pineapple"]],
    ["mango", "Mango"],
    ["mixed-veg", "Mixed vegetables", ["frozen vegetables", "frozen veg", "mixed veg", "stir fry vegetables"]],
  ]),
  ...def("Dairy & eggs", [
    ["egg", "Eggs"],
    ["milk", "Milk", ["cow milk"]],
    ["butter", "Butter", ["margarine"]],
    ["cheese", "Cheese", ["grated cheese", "shredded cheese", "hard cheese"]],
    ["mozzarella", "Mozzarella"],
    ["parmesan", "Parmesan", ["parmigiano", "grana padano", "pecorino"]],
    ["feta", "Feta", ["feta cheese"]],
    ["cream", "Cream", ["fresh cream"]],
    ["yoghurt", "Yoghurt", ["yogurt"]],
    ["halloumi", "Halloumi"],
    ["paneer", "Paneer", ["paneer cheese"]],
    ["cream-cheese", "Cream cheese", ["soft cheese", "philadelphia", "mascarpone"]],
    ["ricotta", "Ricotta", ["cottage cheese"]],
    ["ice-cream", "Ice cream", ["vanilla ice cream", "gelato"]],
  ]),
  ...def("Meat & fish", [
    ["chicken", "Chicken", ["chicken fillet", "whole chicken"]],
    ["minced-beef", "Minced beef", ["ground beef", "beef mince", "mince"]],
    ["bacon", "Bacon", ["pancetta", "lardons"]],
    ["sausage", "Sausages", ["frankfurter", "hot dog", "chipolata", "bratwurst"]],
    ["salmon", "Salmon", ["salmon fillet"]],
    ["tuna", "Tinned tuna", ["tuna", "canned tuna", "tuna steak", "tuna in tomato sauce"]],
    ["beef", "Beef steak", ["steak", "beef", "diced beef", "stewing beef", "braising steak", "sirloin", "rump steak", "frying steak", "rump", "ribeye", "brisket"]],
    ["pork", "Pork", ["pork chop", "pork loin", "pork shoulder", "pork mince", "minced pork", "pork belly", "spare ribs"]],
    ["lamb", "Lamb", ["lamb chop", "lamb mince", "minced lamb", "lamb shoulder", "diced lamb", "leg of lamb"]],
    ["chorizo", "Chorizo"],
    ["prawns", "Prawns", ["shrimp", "king prawn", "tiger prawn"]],
    ["white-fish", "White fish", ["cod", "haddock", "pollock", "hake", "basa", "fish fillet", "white fish fillet", "tilapia", "plaice", "sea bass", "coley"]],
    ["ham", "Ham", ["cooked ham", "gammon"]],
    ["turkey", "Turkey", ["turkey mince", "minced turkey"]],
    ["salami", "Salami", ["pepperoni"]],
    ["smoked-salmon", "Smoked salmon"],
    ["smoked-fish", "Smoked fish", ["smoked haddock", "smoked mackerel", "kipper", "smoked trout"]],
    ["sardines", "Sardines", ["pilchard", "mackerel", "sardines in tomato sauce", "pilchards in tomato sauce", "mackerel in tomato sauce"]],
    ["anchovies", "Anchovies", ["anchovy"]],
    ["fish-fingers", "Fish fingers", ["fish finger"]],
  ]),
  ...def("Cupboard", [
    ["pasta", "Pasta", ["dried pasta", "pappardelle"]],
    ["rice", "Rice"],
    ["noodles", "Noodles"],
    ["bread", "Bread", ["loaf", "sliced bread", "toast", "garlic bread"]],
    ["pitta", "Pitta bread", ["pitta", "pita", "pita bread", "flatbread", "chapati", "roti"]],
    ["naan", "Naan bread", ["naan", "nan bread"]],
    ["burger-buns", "Burger buns", ["burger bun", "bread roll", "brioche bun", "bap", "hot dog roll", "bun", "hot dog bun", "bagel", "english muffin"]],
    ["lasagne-sheets", "Lasagne sheets", ["lasagne", "lasagna", "lasagna sheet", "cannelloni"]],
    ["gnocchi", "Gnocchi"],
    ["couscous", "Couscous", ["cous cous"]],
    ["breadcrumbs", "Breadcrumbs", ["panko", "dried breadcrumbs", "bread crumb"]],
    ["puff-pastry", "Pastry", ["puff pastry", "shortcrust pastry", "ready rolled pastry", "pastry sheet", "filo", "phyllo", "pie crust"]],
    ["tortilla-chips", "Tortilla chips", ["nachos", "corn chips", "taco chips"]],
    ["tortilla", "Tortilla wraps", ["tortilla", "wrap", "taco shell"]],
    ["flour", "Flour"],
    ["oats", "Oats", ["porridge oats", "rolled oats", "muesli", "granola", "oatmeal"]],
    ["oil", "Cooking oil", ["oil"]],
    ["soy-sauce", "Soy sauce", ["tamari", "soya sauce"]],
    ["canned-tomatoes", "Tinned tomatoes", ["canned tomato", "chopped tomato", "tinned tomato", "passata", "tomato sauce", "pasta sauce", "tinned plum tomato", "canned plum tomato"]],
    ["chickpeas", "Chickpeas", ["garbanzo bean", "chick pea"]],
    ["kidney-beans", "Kidney beans"],
    ["black-beans", "Black beans"],
    ["lentils", "Lentils", ["split pea", "dal", "dhal"]],
    ["coconut-milk", "Coconut milk", ["coconut cream"]],
    ["curry-paste", "Curry paste", ["curry sauce", "madras paste", "jalfrezi paste", "rogan josh paste", "balti paste", "massaman paste", "tandoori paste", "tikka masala sauce", "korma sauce"]],
    ["chilli-powder", "Chilli powder", ["chili powder", "taco seasoning", "fajita seasoning", "cajun seasoning", "jerk seasoning", "chipotle"]],
    ["stock", "Stock", ["stock cube", "stock pot", "broth", "bouillon"]],
    ["sweetcorn", "Sweetcorn", ["corn", "tinned sweetcorn"]],
    ["peas", "Peas", ["frozen peas", "garden peas", "sugar snap pea", "mangetout"]],
    ["mayonnaise", "Mayonnaise", ["mayo"]],
    ["pesto", "Pesto"],
    ["honey", "Honey", ["runny honey"]],
    ["sugar", "Sugar", ["demerara"]],
    ["chocolate", "Chocolate"],
    ["peanut-butter", "Peanut butter", ["nut butter", "almond butter"]],
    ["baked-beans", "Baked beans", ["beans in tomato sauce"]],
    ["white-beans", "White beans", ["white kidney bean"]],
    ["olives", "Olives"],
    ["fish-sauce", "Fish sauce", ["nam pla"]],
    ["vinegar", "Vinegar"],
    ["ketchup", "Ketchup", ["tomato ketchup", "brown sauce"]],
    ["mustard", "Mustard"],
    ["cumin", "Cumin", ["ground cumin", "cumin seeds"]],
    ["paprika", "Paprika"],
    ["cinnamon", "Cinnamon", ["ground cinnamon", "cinnamon stick"]],
    ["mixed-herbs", "Dried herbs", ["mixed herbs", "dried herbs", "italian herbs", "herbes de provence", "italian seasoning", "dill"]],
    ["baking-powder", "Baking powder", ["bicarbonate of soda", "baking soda", "bicarb", "bicarbonate"]],
    ["chocolate-spread", "Chocolate spread", ["nutella", "chocolate hazelnut spread"]],
    ["jam", "Jam", ["marmalade", "strawberry jam", "raspberry jam", "preserve", "lemon curd"]],
    ["nuts", "Nuts", ["walnut", "almond", "cashew", "pecan", "hazelnut", "peanut", "pistachio", "pine nut"]],
    ["tahini", "Tahini", ["sesame paste"]],
    ["hot-sauce", "Hot sauce", ["chilli sauce", "sweet chilli sauce", "sriracha", "tabasco", "peri peri sauce", "buffalo sauce", "harissa"]],
    ["bbq-sauce", "BBQ sauce", ["barbecue sauce", "barbeque sauce", "bbq"]],
    ["tomato-puree", "Tomato puree", ["tomato paste"]],
    ["salsa", "Salsa", ["tomato salsa", "pico de gallo", "taco sauce"]],
    ["quinoa", "Quinoa"],
    ["bulgur", "Bulgur wheat", ["bulgar wheat", "cracked wheat"]],
    ["barley", "Pearl barley", ["barley"]],
    ["polenta", "Polenta", ["cornmeal"]],
    ["miso", "Miso paste", ["miso"]],
    ["dried-fruit", "Dried fruit", ["raisin", "sultana", "currant", "dried cranberry", "dried apricot", "dried fig", "prune"]],
    ["pizza-base", "Pizza bases", ["pizza dough", "pizza crust"]],
    ["yeast", "Yeast", ["dried yeast", "fast action yeast"]],
    ["cornflour", "Cornflour", ["corn flour", "cornstarch", "corn starch"]],
    ["biscuits", "Biscuits", ["digestive", "graham cracker", "ginger nut", "rich tea"]],
    ["salt-pepper", "Salt and pepper", ["salt", "black pepper", "white pepper", "peppercorn", "sea salt"]],
  ]),
];

/**
 * Specific kinds of a general ingredient. A dish that needs the general one (pasta) can be
 * made with any of its kinds (penne), so the pantry and the photo scan can be specific.
 */
const VARIETIES: Record<string, Array<[id: string, name: string, aliases?: string[]]>> = {
  "onion": [
    ["red-onion", "Red onions", ["red onion"]],
    ["shallot", "Shallots"],
  ],
  "berries": [
    ["strawberries", "Strawberries", ["strawberry"]],
    ["raspberries", "Raspberries", ["raspberry"]],
    ["blueberries", "Blueberries", ["blueberry"]],
    ["blackberries", "Blackberries", ["blackberry"]],
  ],
  "milk": [
    ["whole-milk", "Whole milk", ["full fat milk"]],
    ["semi-skimmed-milk", "Semi-skimmed milk", ["semi skimmed milk"]],
    ["skimmed-milk", "Skimmed milk", ["skim milk"]],
    ["oat-milk", "Oat milk", ["oat drink"]],
    ["soy-milk", "Soy milk", ["soya milk", "soya drink", "soy drink"]],
    ["almond-milk", "Almond milk", ["almond drink"]],
  ],
  "cheese": [
    ["cheddar", "Cheddar", ["cheddar cheese", "mature cheddar"]],
    ["red-leicester", "Red Leicester"],
    ["gruyere", "Gruyère", ["gruyere cheese", "emmental", "comte"]],
    ["monterey-jack", "Monterey Jack", ["jack cheese", "colby jack"]],
    ["gouda", "Gouda", ["edam"]],
  ],
  "cream": [
    ["double-cream", "Double cream", ["heavy cream", "whipping cream"]],
    ["single-cream", "Single cream", ["light cream", "half and half"]],
  ],
  "yoghurt": [
    ["greek-yoghurt", "Greek yoghurt", ["greek yogurt"]],
    ["natural-yoghurt", "Natural yoghurt", ["plain yogurt", "plain yoghurt", "natural yogurt"]],
    ["sour-cream", "Sour cream", ["soured cream"]],
    ["creme-fraiche", "Crème fraîche", ["creme fraiche"]],
  ],
  "chicken": [
    ["chicken-breast", "Chicken breasts", ["chicken breast"]],
    ["chicken-thigh", "Chicken thighs", ["chicken thigh"]],
    ["chicken-drumstick", "Chicken drumsticks", ["chicken leg", "chicken drumstick"]],
    ["chicken-wings", "Chicken wings", ["chicken wing"]],
  ],
  "pasta": [
    ["spaghetti", "Spaghetti"],
    ["penne", "Penne"],
    ["fusilli", "Fusilli"],
    ["macaroni", "Macaroni"],
    ["linguine", "Linguine"],
    ["tagliatelle", "Tagliatelle", ["fettuccine"]],
    ["farfalle", "Farfalle", ["bow tie pasta"]],
    ["rigatoni", "Rigatoni"],
    ["orzo", "Orzo"],
  ],
  "rice": [
    ["basmati-rice", "Basmati rice", ["basmati"]],
    ["long-grain-rice", "Long grain rice", ["easy cook rice"]],
    ["jasmine-rice", "Jasmine rice", ["thai fragrant rice"]],
    ["risotto-rice", "Risotto rice", ["arborio rice", "arborio", "carnaroli"]],
    ["brown-rice", "Brown rice", ["wholegrain rice"]],
    ["paella-rice", "Paella rice", ["bomba rice"]],
  ],
  "noodles": [
    ["egg-noodles", "Egg noodles", ["egg noodle"]],
    ["rice-noodles", "Rice noodles", ["rice noodle", "vermicelli", "pad thai noodle"]],
    ["udon", "Udon noodles", ["udon"]],
    ["ramen-noodles", "Ramen noodles", ["ramen", "instant noodle"]],
    ["soba", "Soba noodles", ["soba"]],
  ],
  "bread": [
    ["white-bread", "White bread", ["white loaf", "sliced white"]],
    ["wholemeal-bread", "Wholemeal bread", ["brown bread", "whole wheat bread", "wholemeal"]],
    ["sourdough", "Sourdough", ["sourdough bread"]],
    ["baguette", "Baguette", ["french stick"]],
    ["ciabatta", "Ciabatta"],
  ],
  "tortilla": [
    ["flour-tortilla", "Flour tortillas", ["flour tortilla", "plain wrap"]],
    ["corn-tortilla", "Corn tortillas", ["corn tortilla"]],
    ["wholemeal-wrap", "Wholemeal wraps", ["wholemeal wrap"]],
  ],
  "flour": [
    ["plain-flour", "Plain flour", ["all purpose flour"]],
    ["self-raising-flour", "Self-raising flour", ["self raising flour", "self rising flour"]],
    ["bread-flour", "Strong bread flour", ["strong flour", "bread flour"]],
    ["wholemeal-flour", "Wholemeal flour", ["whole wheat flour"]],
  ],
  "oil": [
    ["olive-oil", "Olive oil", ["extra virgin olive oil", "light olive oil"]],
    ["vegetable-oil", "Vegetable oil", ["rapeseed oil", "canola oil"]],
    ["sunflower-oil", "Sunflower oil"],
    ["avocado-oil", "Avocado oil"],
    ["sesame-oil", "Sesame oil", ["toasted sesame oil"]],
    ["coconut-oil", "Coconut oil"],
    ["peanut-oil", "Peanut oil", ["groundnut oil"]],
  ],
  "lentils": [
    ["red-lentils", "Red lentils", ["red lentil", "split red lentil"]],
    ["green-lentils", "Green lentils", ["green lentil", "brown lentil"]],
    ["puy-lentils", "Puy lentils", ["puy lentil", "beluga lentil"]],
  ],
  "curry-paste": [
    ["curry-powder", "Curry powder", ["madras powder"]],
    ["tikka-paste", "Tikka masala paste", ["tikka paste", "tikka masala paste"]],
    ["korma-paste", "Korma paste"],
    ["thai-red-curry-paste", "Thai red curry paste", ["red curry paste"]],
    ["thai-green-curry-paste", "Thai green curry paste", ["green curry paste"]],
    ["garam-masala", "Garam masala"],
  ],
  "chilli-powder": [
    ["chilli-flakes", "Chilli flakes", ["chili flakes", "red pepper flakes", "crushed chillies", "crushed chilli"]],
    ["cayenne", "Cayenne pepper", ["cayenne"]],
  ],
  "stock": [
    ["chicken-stock", "Chicken stock", ["chicken broth", "chicken stock cube"]],
    ["vegetable-stock", "Vegetable stock", ["vegetable broth", "veg stock"]],
    ["beef-stock", "Beef stock", ["beef broth"]],
    ["fish-stock", "Fish stock"],
  ],
  "honey": [
    ["maple-syrup", "Maple syrup"],
    ["golden-syrup", "Golden syrup"],
    ["agave-syrup", "Agave syrup", ["agave"]],
  ],
  "sugar": [
    ["caster-sugar", "Caster sugar", ["superfine sugar"]],
    ["granulated-sugar", "Granulated sugar", ["white sugar"]],
    ["brown-sugar", "Brown sugar", ["light brown sugar", "dark brown sugar", "demerara sugar", "muscovado"]],
    ["icing-sugar", "Icing sugar", ["powdered sugar", "confectioners sugar"]],
  ],
  "chocolate": [
    ["dark-chocolate", "Dark chocolate", ["plain chocolate"]],
    ["milk-chocolate", "Milk chocolate"],
    ["chocolate-chips", "Chocolate chips", ["choc chips"]],
    ["cocoa", "Cocoa powder", ["cocoa", "cacao", "drinking chocolate", "hot chocolate"]],
  ],
  "white-beans": [
    ["cannellini-beans", "Cannellini beans"],
    ["butter-beans", "Butter beans", ["lima beans"]],
    ["haricot-beans", "Haricot beans", ["navy beans"]],
    ["borlotti-beans", "Borlotti beans"],
  ],
  "olives": [
    ["black-olives", "Black olives"],
    ["green-olives", "Green olives"],
    ["kalamata-olives", "Kalamata olives", ["kalamata"]],
  ],
  "vinegar": [
    ["white-wine-vinegar", "White wine vinegar"],
    ["red-wine-vinegar", "Red wine vinegar"],
    ["cider-vinegar", "Cider vinegar", ["apple cider vinegar"]],
    ["rice-vinegar", "Rice vinegar", ["rice wine vinegar"]],
    ["balsamic-vinegar", "Balsamic vinegar", ["balsamic"]],
    ["malt-vinegar", "Malt vinegar"],
  ],
  "mustard": [
    ["dijon-mustard", "Dijon mustard", ["dijon"]],
    ["english-mustard", "English mustard"],
    ["wholegrain-mustard", "Wholegrain mustard"],
    ["yellow-mustard", "Yellow mustard", ["american mustard"]],
  ],
  "paprika": [
    ["smoked-paprika", "Smoked paprika", ["pimenton"]],
    ["sweet-paprika", "Sweet paprika"],
  ],
  "mixed-herbs": [
    ["oregano", "Oregano", ["dried oregano"]],
    ["thyme", "Thyme", ["dried thyme"]],
    ["rosemary", "Rosemary", ["dried rosemary"]],
    ["sage", "Sage", ["dried sage"]],
    ["bay-leaves", "Bay leaves", ["bay leaf"]],
    ["dried-basil", "Dried basil"],
    ["dried-parsley", "Dried parsley"],
  ],
};

export const INGREDIENTS: Ingredient[] = [
  ...GENERAL,
  ...Object.entries(VARIETIES).flatMap(([group, rows]) => {
    const parent = GENERAL.find((i) => i.id === group)!;
    return rows.map(([id, name, aliases]) => ({ id, name, aliases, category: parent.category, group }));
  }),
];

const BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));

/** The general ingredient a specific kind belongs to ("penne" -> "pasta"), if any. */
export const ingredientGroup = (id: string): string | undefined => BY_ID.get(id)?.group;

/** The specific kinds of a general ingredient ("pasta" -> spaghetti, penne…). */
export const ingredientKinds = (id: string): Ingredient[] => INGREDIENTS.filter((i) => i.group === id);

/** True when having `have` covers a recipe's `need`: the same ingredient, or a kind of it. */
export const covers = (have: string, need: string): boolean => have === need || BY_ID.get(have)?.group === need;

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

// Longest term first; on a tie the specific kind wins, so "penne pasta" is penne.
const TERMS: Array<{ term: string; id: string; specific: boolean }> = INGREDIENTS.flatMap((i) =>
  [i.name, i.id.replace(/-/g, " "), ...(i.aliases ?? [])].map((t) => ({ term: normalise(t), id: i.id, specific: !!i.group })),
).sort((a, b) => b.term.length - a.term.length || Number(b.specific) - Number(a.specific));

/**
 * Map free text to a known ingredient, or null. The longest matching term
 * wins, so "coconut milk" is not mistaken for "milk".
 */
export function resolveIngredient(text: string): string | null {
  const padded = ` ${normalise(text)} `;
  if (padded.trim() === "") return null;
  return TERMS.find(({ term }) => padded.includes(` ${term} `))?.id ?? null;
}
