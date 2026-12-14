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
    ["cauliflower", "Cauliflower"],
    ["cabbage", "Cabbage", ["red cabbage", "white cabbage", "savoy cabbage"]],
    ["leek", "Leeks"],
    ["celery", "Celery", ["celery stick", "celery stalk"]],
    ["sweet-potato", "Sweet potatoes", ["yam"]],
    ["squash", "Squash", ["butternut squash", "butternut", "pumpkin"]],
    ["parsnip", "Parsnips"],
    ["green-beans", "Green beans", ["french beans", "fine beans", "runner beans"]],
    ["asparagus", "Asparagus"],
    ["beetroot", "Beetroot", ["beet"]],
    ["fresh-chilli", "Fresh chillies", ["chilli", "chillies", "chili", "chilies", "red chilli", "green chilli", "jalapeno"]],
    ["lime", "Limes"],
    ["orange", "Oranges", ["satsuma", "clementine", "mandarin", "tangerine"]],
    ["apple", "Apples", ["cooking apple", "eating apple"]],
    ["berries", "Berries", ["strawberry", "blueberry", "raspberry", "blackberry", "mixed berries"]],
    ["pineapple", "Pineapple", ["tinned pineapple"]],
    ["mango", "Mango"],
    ["coriander", "Coriander", ["cilantro", "fresh coriander"]],
    ["parsley", "Parsley", ["flat leaf parsley", "fresh parsley"]],
    ["mint", "Mint", ["fresh mint"]],
    ["mixed-veg", "Mixed vegetables", ["frozen vegetables", "frozen veg", "mixed veg", "stir fry vegetables"]],
  ]),
  ...def("Dairy & eggs", [
    ["egg", "Eggs"],
    ["milk", "Milk", ["whole milk", "semi skimmed milk", "skimmed milk", "oat milk", "almond milk", "rice milk", "oat drink", "soya drink", "soy drink", "almond drink"]],
    ["butter", "Butter", ["margarine"]],
    ["cheese", "Cheese", ["cheddar", "cheddar cheese", "grated cheese", "shredded cheese", "red leicester", "gruyere", "gouda", "edam", "emmental", "monterey jack"]],
    ["mozzarella", "Mozzarella"],
    ["parmesan", "Parmesan", ["parmigiano", "grana padano", "pecorino"]],
    ["feta", "Feta", ["feta cheese"]],
    ["cream", "Cream", ["double cream", "single cream", "heavy cream"]],
    ["yoghurt", "Yoghurt", ["yogurt", "greek yoghurt", "greek yogurt", "natural yoghurt", "plain yoghurt"]],
    ["cream-cheese", "Cream cheese", ["soft cheese", "philadelphia", "mascarpone"]],
    ["soured-cream", "Soured cream", ["sour cream", "creme fraiche"]],
    ["halloumi", "Halloumi"],
    ["ricotta", "Ricotta", ["cottage cheese"]],
    ["paneer", "Paneer", ["paneer cheese"]],
    ["ice-cream", "Ice cream", ["vanilla ice cream", "gelato"]],
  ]),
  ...def("Meat & fish", [
    ["chicken", "Chicken", ["chicken breast", "chicken thigh", "chicken fillet"]],
    ["minced-beef", "Minced beef", ["ground beef", "beef mince", "mince"]],
    ["bacon", "Bacon", ["pancetta", "lardons"]],
    ["sausage", "Sausages", ["frankfurter", "hot dog", "chipolata", "bratwurst"]],
    ["salmon", "Salmon", ["salmon fillet"]],
    ["tuna", "Tinned tuna", ["tuna", "canned tuna", "tuna steak", "tuna in tomato sauce"]],
    ["ham", "Ham", ["cooked ham", "gammon"]],
    ["beef", "Beef", ["steak", "stewing beef", "diced beef", "sirloin", "rump", "ribeye", "brisket"]],
    ["pork", "Pork", ["pork chop", "pork belly", "pork mince", "minced pork", "spare ribs"]],
    ["lamb", "Lamb", ["lamb chop", "lamb mince", "minced lamb"]],
    ["turkey", "Turkey", ["turkey mince", "minced turkey"]],
    ["chorizo", "Chorizo"],
    ["salami", "Salami", ["pepperoni"]],
    ["white-fish", "White fish", ["cod", "haddock", "pollock", "hake", "basa", "tilapia", "plaice", "sea bass", "coley", "fish fillet"]],
    ["smoked-salmon", "Smoked salmon"],
    ["smoked-fish", "Smoked fish", ["smoked haddock", "smoked mackerel", "kipper", "smoked trout"]],
    ["prawns", "Prawns", ["shrimp"]],
    ["sardines", "Sardines", ["pilchard", "mackerel", "sardines in tomato sauce", "pilchards in tomato sauce", "mackerel in tomato sauce"]],
    ["anchovies", "Anchovies", ["anchovy"]],
    ["fish-fingers", "Fish fingers", ["fish finger"]],
  ]),
  ...def("Cupboard", [
    ["pasta", "Pasta", ["spaghetti", "penne", "fusilli", "macaroni", "linguine", "tagliatelle", "fettuccine", "pappardelle", "farfalle", "rigatoni", "orzo"]],
    ["rice", "Rice", ["basmati rice", "long grain rice", "jasmine rice", "risotto rice", "arborio rice"]],
    ["noodles", "Noodles", ["egg noodle", "rice noodle", "ramen", "udon", "vermicelli", "soba"]],
    ["bread", "Bread", ["loaf", "sliced bread", "sourdough", "toast", "garlic bread"]],
    ["tortilla", "Tortilla wraps", ["tortilla", "wrap", "flour tortilla", "taco shell", "fajita wrap"]],
    ["flour", "Flour", ["plain flour", "all purpose flour", "self raising flour"]],
    ["oats", "Oats", ["porridge oats", "rolled oats", "muesli", "granola", "oatmeal"]],
    ["oil", "Cooking oil", ["oil", "olive oil", "vegetable oil", "sunflower oil", "rapeseed oil"]],
    ["soy-sauce", "Soy sauce", ["tamari", "soya sauce"]],
    ["canned-tomatoes", "Tinned tomatoes", ["canned tomato", "chopped tomato", "tinned tomato", "passata", "tomato sauce", "pasta sauce", "tinned plum tomato", "canned plum tomato"]],
    ["chickpeas", "Chickpeas", ["garbanzo bean", "chick pea"]],
    ["kidney-beans", "Kidney beans"],
    ["black-beans", "Black beans"],
    ["lentils", "Lentils", ["red lentil", "green lentil", "split pea", "dal", "dhal"]],
    ["coconut-milk", "Coconut milk", ["coconut cream"]],
    ["curry-paste", "Curry paste", ["curry powder", "curry sauce", "tikka masala paste", "tikka paste", "korma paste", "madras paste", "jalfrezi paste", "rogan josh paste", "balti paste", "massaman paste", "tandoori paste", "garam masala", "tikka masala sauce", "korma sauce"]],
    ["chilli-powder", "Chilli powder", ["chili powder", "chilli flakes", "chili flakes", "taco seasoning", "fajita seasoning", "cajun seasoning", "jerk seasoning", "cayenne", "chipotle", "red pepper flakes", "crushed chilli"]],
    ["stock", "Stock", ["stock cube", "chicken stock", "vegetable stock", "beef stock", "broth", "bouillon"]],
    ["sweetcorn", "Sweetcorn", ["corn", "tinned sweetcorn"]],
    ["peas", "Peas", ["frozen peas", "garden peas", "sugar snap pea", "mangetout"]],
    ["mayonnaise", "Mayonnaise", ["mayo"]],
    ["pesto", "Pesto"],
    ["honey", "Honey", ["maple syrup", "golden syrup", "agave"]],
    ["sugar", "Sugar", ["caster sugar", "brown sugar", "icing sugar", "granulated sugar", "demerara"]],
    ["baking-powder", "Baking powder", ["bicarbonate of soda", "baking soda", "bicarb", "bicarbonate"]],
    ["cocoa", "Cocoa powder", ["cocoa", "cacao", "drinking chocolate", "hot chocolate"]],
    ["chocolate", "Chocolate", ["dark chocolate", "milk chocolate", "white chocolate", "chocolate chip", "chocolate bar", "cooking chocolate"]],
    ["chocolate-spread", "Chocolate spread", ["nutella", "chocolate hazelnut spread"]],
    ["jam", "Jam", ["marmalade", "strawberry jam", "raspberry jam", "preserve", "lemon curd"]],
    ["peanut-butter", "Peanut butter", ["nut butter", "almond butter"]],
    ["nuts", "Nuts", ["walnut", "almond", "cashew", "pecan", "hazelnut", "peanut", "pistachio", "pine nut"]],
    ["tahini", "Tahini", ["sesame paste"]],
    ["vinegar", "Vinegar", ["malt vinegar", "cider vinegar", "balsamic vinegar", "balsamic", "wine vinegar", "rice vinegar"]],
    ["mustard", "Mustard", ["dijon", "wholegrain mustard", "english mustard"]],
    ["ketchup", "Ketchup", ["tomato ketchup", "brown sauce"]],
    ["bbq-sauce", "BBQ sauce", ["barbecue sauce", "barbeque sauce", "bbq"]],
    ["hot-sauce", "Hot sauce", ["chilli sauce", "sweet chilli sauce", "sriracha", "tabasco", "peri peri sauce", "buffalo sauce", "harissa"]],
    ["tomato-puree", "Tomato puree", ["tomato paste"]],
    ["salsa", "Salsa", ["tomato salsa", "pico de gallo", "taco sauce"]],
    ["tortilla-chips", "Tortilla chips", ["corn chips", "nacho chips", "taco chips", "nachos"]],
    ["breadcrumbs", "Breadcrumbs", ["panko", "bread crumb"]],
    ["couscous", "Couscous", ["pearl couscous"]],
    ["quinoa", "Quinoa"],
    ["bulgur", "Bulgur wheat", ["bulgar wheat", "cracked wheat"]],
    ["barley", "Pearl barley", ["barley"]],
    ["polenta", "Polenta", ["cornmeal"]],
    ["gnocchi", "Gnocchi"],
    ["lasagne-sheets", "Lasagne sheets", ["lasagna sheets", "lasagne pasta", "cannelloni"]],
    ["baked-beans", "Baked beans", ["beans in tomato sauce"]],
    ["white-beans", "White beans", ["cannellini bean", "butter bean", "haricot bean", "white kidney bean", "borlotti bean"]],
    ["tofu", "Tofu", ["bean curd"]],
    ["miso", "Miso paste", ["miso"]],
    ["dried-fruit", "Dried fruit", ["raisin", "sultana", "currant", "dried cranberry", "dried apricot", "dried fig", "prune"]],
    ["flatbread", "Flatbreads", ["naan", "naan bread", "pitta", "pitta bread", "pita", "pita bread", "chapati", "roti"]],
    ["bread-rolls", "Bread rolls", ["bun", "burger bun", "hot dog bun", "bap", "bagel", "english muffin", "baguette", "ciabatta"]],
    ["pastry", "Pastry", ["puff pastry", "shortcrust pastry", "filo", "phyllo", "pie crust"]],
    ["pizza-base", "Pizza bases", ["pizza dough", "pizza crust"]],
    ["yeast", "Yeast", ["dried yeast", "fast action yeast"]],
    ["cornflour", "Cornflour", ["corn flour", "cornstarch", "corn starch"]],
    ["cumin", "Cumin", ["ground cumin", "cumin seed"]],
    ["paprika", "Paprika", ["smoked paprika"]],
    ["cinnamon", "Cinnamon", ["ground cinnamon", "cinnamon stick"]],
    ["mixed-herbs", "Dried herbs", ["mixed herbs", "oregano", "thyme", "rosemary", "sage", "italian seasoning", "herbes de provence", "bay leaf", "bay leaves", "dried basil", "dill"]],
    ["olives", "Olives", ["black olive", "green olive", "kalamata olive"]],
    ["biscuits", "Biscuits", ["digestive", "graham cracker", "ginger nut", "rich tea"]],
    // Salt and pepper are assumed to be in every kitchen, so no dish needs them. They are listed
    // so that "black pepper" is not mistaken for bell peppers (the alias "pepper" above).
    ["salt-pepper", "Salt and pepper", ["salt", "black pepper", "white pepper", "peppercorn", "sea salt"]],
  ]),
];

const BY_ID = new Map(INGREDIENTS.map((i) => [i.id, i]));

export const ingredientName = (id: string): string => BY_ID.get(id)?.name ?? id;
export const isIngredientId = (id: string): boolean => BY_ID.has(id);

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
