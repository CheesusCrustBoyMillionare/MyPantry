# MyPantry

Scan your kitchen with your phone, see what you can cook, and shop for the dishes you like.

- **Setup** – a first-visit guide in four steps: fill the pantry (scan, tick everyday items, or a sample kitchen), say what you don't eat, rate 10 dishes, then see what you can cook tonight.
- **Scan** – the camera button on every page (or the Scan tab) photographs a cupboard, fridge, freezer or till receipt; what's found goes straight into the pantry, in the right place, with Undo. Items the scan isn't sure about wait for a tap. A single packet can be added by its barcode, looked up in [Open Food Facts](https://world.openfoodfacts.org).
- **Pantry** – what is in stock, editable by hand or from an "Everyday basics" checklist (tick pasta, eggs, oil… and add them in one go), plus the kitchen equipment you have. Dishes that need equipment you lack are left out of suggestions.
- **Dishes** – first asks what you don't eat (vegetarian, vegan or pescatarian, allergies, foods you never eat) and hides those dishes everywhere; change it later on Pantry. Then mark dishes you like and dislike. "For you" starts with 10: a broad mix of cuisines and kinds of meal. Rated dishes leave the list, and "Show 10 more" adds dishes like the ones you liked, plus a few wildcards.
- **Cook** – cook mode opens a dish full screen: what you need, then one step at a time in big text with the screen kept awake (ingredients and the video link sit beside the steps on a wide screen). Recipes show amounts for the number of people eating, and the shopping list scales with it. Missing one item? A swap from what you have (yoghurt for cream, cheddar for parmesan) is offered, and dishes you can make with a swap get their own section on the home page.
- **Eat** – plan the week by putting dishes on days (from the This week page or a dish's recipe), then add everything they still need to My list in one go, with amounts. The home page shows tonight's planned dish, a Cook again list of dishes cooked and liked, and puts dishes first that use up food needing eating soon: fresh food kept past its usual life, or anything marked ⏰ on the Pantry page.
- **Shop** – one list, sorted by aisle in the order a shop is walked. Ticking an item off puts it straight into the pantry (with Undo). Under the list sit suggestions: what to buy so the most liked dishes become makeable for the fewest items, one tap to add. Liking a dish offers to add what it still needs. Also finds the closest supermarkets (Google rating, opening hours, kind of shop). "Shop on Amazon" opens Amazon's grocery search for each item in turn (US, UK, Canada or Australia store), so you can add them to your Amazon cart.
- **Hungry** – the home page: what you can make right now, and what is one item away. "I cooked this" takes what you used up out of the pantry (and onto the shopping list if you like), and asks how it was, which counts as a like or dislike for "For you".

## Running it

```bash
npm install
cp .env.example .env.local   # then add your Anthropic API key
npm run dev
```

Open http://localhost:3000.

To try it on a phone on the same Wi-Fi, run the production build (`npm run build`, then `npm start`) and open `http://<your computer's IP address>:3000` on the phone. Installing it to the home screen needs HTTPS, so deploy it for that.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |

## How it is put together

Next.js (App Router) + TypeScript + Tailwind CSS.

| Path | Purpose |
| --- | --- |
| `src/lib/ingredients.ts` | Known ingredients and the name matcher (`"Cherry tomatoes"` → `tomato`). General ingredients (pasta, cooking oil, dried herbs…) have specific kinds (penne, olive oil, oregano…); a dish that needs the general one can use any kind |
| `src/lib/dishes.ts` | The dish catalog (about 775 dishes): what each dish needs, its cuisine and kind of meal |
| `src/lib/amazon.ts` | Amazon grocery search links for shopping-list items, using US food words on US-style stores |
| `src/lib/discover.ts` | Picks the next 10 "For you" dishes from dish similarity and your likes |
| `src/lib/equipment.ts` | Kitchen equipment, and what each dish needs to be cooked |
| `src/lib/planner.ts` | What can be made now, and the shopping planner |
| `src/lib/diet.ts` | Eating styles, allergies and foods never eaten, and which dishes they rule out |
| `src/lib/cooking.ts` | "I cooked this": which pantry items a dish used, and when it was last cooked |
| `src/lib/store.ts` | App state, saved in the browser's local storage |
| `src/app/api/scan/route.ts` | Sends kitchen or receipt photos to Claude and returns the items found |
| `src/app/api/barcode/route.ts` | Looks a barcode up in Open Food Facts (no key needed) |
| `src/lib/scanJob.ts` | Runs a scan and adds the result to the pantry, wherever it was started |
| `src/lib/stores.ts`, `src/app/api/stores/route.ts` | Finds nearby supermarkets with Google's Places API: rating, opening hours and kind of shop |
| `src/app/*/page.tsx` | The five screens |

## Adding dishes

Dishes live in `src/lib/dishes.ts`. List only the ingredients that define a dish in `needs` (usually three to six); leave out what every kitchen is assumed to have, such as salt, pepper and water. `optional` extras never block a dish or reach the shopping list. Every dish also needs a `cuisine` and a `kind` of meal, which the "For you" suggestions use.

Each new dish also needs:

- an entry in `EQUIPMENT_NEEDED` in `src/lib/equipment.ts` (an empty list if it needs nothing but a knife and a bowl);
- ingredient ids that exist in `src/lib/ingredients.ts`. Add a new ingredient there first, with the aliases people write on labels (`"pitta bread"`, `"oat drink"`), and if it is meat, fish, dairy, egg, gluten, nuts or soy, list it in `src/lib/diet.ts` so diets and allergies rule it out.

Keep dish ids stable, because saved likes and dislikes are stored by id. `npm test` checks the catalog: known ingredients, unique ids and names, equipment for every dish, and that every ingredient name, id and alias still resolves to its own ingredient.

## Current limits

- Data lives in the browser on one device. There are no accounts and nothing syncs between devices yet.
- The dish catalog is a fixed list of about 775 dishes in code.
- Stock is in/out per ingredient; amounts are notes and are not used when matching recipes.
- There are no accounts and no scan passcode. `/api/scan` and `/api/barcode` are guarded by Vercel BotID (`src/instrumentation-client.ts` and `checkBotId()` in the route), an invisible check that the request comes from the app in a real browser, so scans can't be scripted. On Vercel, a firewall rule also limits each IP address to 10 scans every 10 minutes. BotID only works on Vercel; in local development every request counts as human.
- The supermarket finder on the Shop page needs `GOOGLE_MAPS_API_KEY` (a Google Maps Platform key with the Places API (New) turned on); until it is set, the finder says it is not set up. Each search is a billed Places request, so restrict the key to the Places API and set a daily quota in Google Cloud. Locations are sent to Google for the search and are not stored.
