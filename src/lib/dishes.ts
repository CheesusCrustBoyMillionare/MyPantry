export interface Dish {
  id: string;
  name: string;
  emoji: string;
  minutes: number;
  /** Ingredient ids that must be in stock to make the dish. */
  needs: string[];
  /** Nice to have; never blocks the dish or lands on the shopping list. */
  optional?: string[];
  method: string;
}

export const DISHES: Dish[] = [
  { id: "bolognese", name: "Spaghetti bolognese", emoji: "🍝", minutes: 40, needs: ["pasta", "minced-beef", "onion", "garlic", "canned-tomatoes"], optional: ["parmesan", "carrot"], method: "Brown the mince with onion and garlic, simmer with tomatoes for 25 minutes, serve over pasta." },
  { id: "tomato-pasta", name: "Tomato pasta", emoji: "🍅", minutes: 20, needs: ["pasta", "canned-tomatoes", "garlic", "oil"], optional: ["basil", "parmesan"], method: "Soften garlic in oil, add tomatoes and simmer 10 minutes, toss with cooked pasta." },
  { id: "pesto-pasta", name: "Pesto pasta", emoji: "🌿", minutes: 15, needs: ["pasta", "pesto"], optional: ["parmesan", "tomato"], method: "Cook the pasta, keep a splash of the water, and stir through the pesto." },
  { id: "mac-cheese", name: "Mac and cheese", emoji: "🧀", minutes: 30, needs: ["pasta", "cheese", "milk", "butter", "flour"], method: "Make a white sauce from butter, flour and milk, melt in the cheese, stir through pasta and grill." },
  { id: "carbonara", name: "Carbonara", emoji: "🥓", minutes: 20, needs: ["pasta", "bacon", "egg", "parmesan"], optional: ["garlic"], method: "Fry the bacon, toss with hot pasta off the heat, then stir in beaten egg and parmesan." },
  { id: "tuna-pasta", name: "Tuna sweetcorn pasta", emoji: "🐟", minutes: 15, needs: ["pasta", "tuna", "mayonnaise", "sweetcorn"], method: "Cook and cool the pasta, then mix with tuna, sweetcorn and mayonnaise." },
  { id: "chicken-stir-fry", name: "Chicken stir-fry", emoji: "🥡", minutes: 25, needs: ["chicken", "bell-pepper", "soy-sauce", "garlic", "oil", "rice"], optional: ["ginger", "broccoli"], method: "Stir-fry sliced chicken, add peppers and garlic, finish with soy sauce and serve on rice." },
  { id: "veg-noodles", name: "Veggie noodle stir-fry", emoji: "🍜", minutes: 20, needs: ["noodles", "soy-sauce", "garlic", "carrot", "bell-pepper", "oil"], optional: ["spring-onion", "ginger"], method: "Stir-fry the vegetables, add cooked noodles and soy sauce, toss until hot." },
  { id: "egg-fried-rice", name: "Egg fried rice", emoji: "🍚", minutes: 20, needs: ["rice", "egg", "soy-sauce", "oil", "peas"], optional: ["spring-onion"], method: "Fry cold cooked rice with peas, push aside, scramble the egg, then mix with soy sauce." },
  { id: "chicken-curry", name: "Chicken curry", emoji: "🍛", minutes: 35, needs: ["chicken", "onion", "garlic", "curry-paste", "coconut-milk", "rice"], optional: ["spinach"], method: "Fry onion, garlic and curry paste, add chicken and coconut milk, simmer 20 minutes, serve with rice." },
  { id: "chickpea-curry", name: "Chickpea curry", emoji: "🥘", minutes: 30, needs: ["chickpeas", "onion", "garlic", "canned-tomatoes", "curry-paste", "rice"], optional: ["spinach", "coconut-milk"], method: "Fry onion, garlic and curry paste, add tomatoes and chickpeas, simmer 15 minutes, serve with rice." },
  { id: "chilli", name: "Chilli con carne", emoji: "🌶️", minutes: 45, needs: ["minced-beef", "onion", "garlic", "canned-tomatoes", "kidney-beans", "chilli-powder", "rice"], optional: ["bell-pepper"], method: "Brown mince with onion, garlic and chilli powder, add tomatoes and beans, simmer 30 minutes." },
  { id: "tacos", name: "Beef tacos", emoji: "🌮", minutes: 25, needs: ["minced-beef", "tortilla", "onion", "cheese", "tomato"], optional: ["lettuce", "avocado", "chilli-powder"], method: "Brown the mince with onion, then pile into warm tortillas with cheese and chopped tomato." },
  { id: "quesadillas", name: "Chicken quesadillas", emoji: "🫓", minutes: 20, needs: ["tortilla", "chicken", "cheese"], optional: ["bell-pepper", "spring-onion"], method: "Fill a tortilla with cooked chicken and cheese, fold, and fry until crisp on both sides." },
  { id: "burritos", name: "Bean burritos", emoji: "🌯", minutes: 25, needs: ["tortilla", "black-beans", "rice", "cheese"], optional: ["avocado", "tomato"], method: "Warm the beans, then wrap with cooked rice and cheese in a tortilla." },
  { id: "flatbread-pizza", name: "Tortilla pizza", emoji: "🍕", minutes: 15, needs: ["tortilla", "canned-tomatoes", "mozzarella"], optional: ["basil", "mushroom"], method: "Spread tomato on a tortilla, top with mozzarella, and bake hot for 8 minutes." },
  { id: "omelette", name: "Omelette", emoji: "🍳", minutes: 10, needs: ["egg", "butter"], optional: ["cheese", "mushroom"], method: "Beat the eggs, cook in foaming butter, add any filling and fold." },
  { id: "scrambled-eggs", name: "Scrambled eggs on toast", emoji: "🍞", minutes: 10, needs: ["egg", "bread", "butter"], optional: ["milk"], method: "Stir beaten eggs gently in butter over a low heat, pile onto toast." },
  { id: "french-toast", name: "French toast", emoji: "🥖", minutes: 15, needs: ["bread", "egg", "milk", "butter"], optional: ["honey", "banana"], method: "Soak bread in beaten egg and milk, then fry in butter until golden." },
  { id: "pancakes", name: "Pancakes", emoji: "🥞", minutes: 20, needs: ["flour", "egg", "milk", "butter"], optional: ["honey", "lemon", "banana"], method: "Whisk flour, egg and milk to a batter and fry thin pancakes in butter." },
  { id: "porridge", name: "Porridge", emoji: "🥣", minutes: 10, needs: ["oats", "milk"], optional: ["banana", "honey"], method: "Simmer oats in milk for 5 minutes, stirring, and add toppings." },
  { id: "grilled-cheese", name: "Grilled cheese sandwich", emoji: "🥪", minutes: 10, needs: ["bread", "cheese", "butter"], method: "Butter the outside of a cheese sandwich and fry until golden and melted." },
  { id: "blt", name: "BLT sandwich", emoji: "🥬", minutes: 15, needs: ["bread", "bacon", "lettuce", "tomato", "mayonnaise"], method: "Crisp the bacon and layer with lettuce, tomato and mayonnaise in toast." },
  { id: "avocado-toast", name: "Avocado toast", emoji: "🥑", minutes: 10, needs: ["bread", "avocado"], optional: ["egg", "lemon"], method: "Mash the avocado onto toast, with a squeeze of lemon or a fried egg if you have one." },
  { id: "salmon-potatoes", name: "Baked salmon and potatoes", emoji: "🐠", minutes: 35, needs: ["salmon", "potato", "lemon", "oil"], optional: ["broccoli"], method: "Roast oiled potato chunks for 20 minutes, add the salmon and lemon, roast 12 more." },
  { id: "sausage-mash", name: "Sausage and mash", emoji: "🌭", minutes: 35, needs: ["sausage", "potato", "butter", "milk"], optional: ["peas", "onion"], method: "Cook the sausages, boil and mash the potatoes with butter and milk." },
  { id: "jacket-potato", name: "Cheesy jacket potato", emoji: "🥔", minutes: 60, needs: ["potato", "cheese", "butter"], optional: ["bacon", "spring-onion"], method: "Bake the potato until soft, split, and fill with butter and cheese." },
  { id: "tray-bake", name: "Chicken tray bake", emoji: "🍗", minutes: 50, needs: ["chicken", "potato", "carrot", "onion", "oil"], optional: ["garlic", "lemon"], method: "Toss everything in oil on one tray and roast for 40 minutes." },
  { id: "greek-salad", name: "Greek salad", emoji: "🥗", minutes: 10, needs: ["cucumber", "tomato", "feta", "oil", "onion"], optional: ["lemon"], method: "Chop the vegetables, crumble over feta, and dress with oil." },
  { id: "lentil-soup", name: "Lentil soup", emoji: "🍲", minutes: 35, needs: ["lentils", "onion", "carrot", "garlic", "stock"], optional: ["bread", "lemon"], method: "Soften onion, carrot and garlic, add lentils and stock, simmer 25 minutes." },
  { id: "tomato-soup", name: "Tomato soup", emoji: "🥫", minutes: 25, needs: ["canned-tomatoes", "onion", "garlic", "stock"], optional: ["cream", "bread", "basil"], method: "Soften onion and garlic, add tomatoes and stock, simmer 15 minutes and blend." },
  { id: "risotto", name: "Mushroom risotto", emoji: "🍄", minutes: 40, needs: ["rice", "mushroom", "onion", "garlic", "stock", "butter", "parmesan"], method: "Fry onion, garlic and mushrooms, stir in rice, add hot stock a ladle at a time, finish with butter and parmesan." },
];
