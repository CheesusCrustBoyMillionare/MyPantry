# MyPantry

Scan your kitchen with your phone, see what you can cook, and shop for the dishes you like.

- **Scan** – photograph a cupboard, fridge or freezer; the app lists the food it sees and you confirm it.
- **Pantry** – what is in stock, editable by hand.
- **Dishes** – search the catalog of about 760 dishes and mark the ones you like and dislike.
- **Shop** – suggests what to buy so the most liked dishes become makeable for the fewest items, plus a tick-off list that moves bought items into the pantry.
- **Hungry** – one button that shows what you can make right now, and what is one item away.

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
| `src/lib/ingredients.ts` | Known ingredients and the name matcher (`"Cherry tomatoes"` → `tomato`) |
| `src/lib/dishes.ts` | The dish catalog: what each dish needs |
| `src/lib/planner.ts` | What can be made now, and the shopping planner |
| `src/lib/store.ts` | App state, saved in the browser's local storage |
| `src/app/api/scan/route.ts` | Sends photos to Claude and returns the items found |
| `src/app/*/page.tsx` | The five screens |

## Adding dishes

Dishes live in `src/lib/dishes.ts`. List only the ingredients that define a dish in `needs` (usually three to six); leave out what every kitchen is assumed to have, such as salt, pepper and water. `optional` extras never block a dish or reach the shopping list.

Every id in `needs` must exist in `src/lib/ingredients.ts`, so add a new ingredient there first, with the aliases people write on labels (`"pitta bread"`, `"oat drink"`). Keep dish ids stable, because saved likes and dislikes are stored by id. `npm test` checks the catalog: known ingredients, unique ids and names, and that every alias still resolves to its own ingredient.

## Current limits

- Data lives in the browser on one device. There are no accounts and nothing syncs between devices yet.
- The dish catalog is a fixed list of about 760 dishes in code.
- Stock is in/out per ingredient; amounts are notes and are not used when matching recipes.
- `/api/scan` has no sign-in or rate limit, so add one before deploying publicly: anyone who finds the URL can spend your API credit.
