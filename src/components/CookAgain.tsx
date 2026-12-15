"use client";

import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { CookModeButton } from "@/components/CookMode";
import { useServings } from "@/components/ServingsPicker";
import { amountFor } from "@/lib/amounts";
import { cookAgain, cookedWhen } from "@/lib/cooking";
import { suitsDiet } from "@/lib/diet";
import { DISHES } from "@/lib/dishes";
import { ingredientName } from "@/lib/ingredients";
import { missingFor, stockFrom } from "@/lib/planner";
import { useAppState } from "@/lib/store";

/** Dishes cooked and enjoyed before, one tap from cooking again. */
export function CookAgain() {
  const { cooked, prefs, pantry, diet } = useAppState();
  const servings = useServings();
  const stock = stockFrom(pantry.map((p) => p.name));
  const again = cookAgain(cooked ?? [], (id) => prefs[id] === "like")
    .map((c) => ({ ...c, dish: DISHES.find((d) => d.id === c.dish) }))
    .filter((c) => c.dish && suitsDiet(c.dish, diet));
  if (again.length === 0) return null;
  return (
    <section aria-labelledby="again-heading">
      <h2 id="again-heading" className="mb-2 text-lg font-semibold">Cook again</h2>
      <ul className="card divide-y divide-stone-100 p-0">
        {again.map(({ dish, at }) => {
          const missing = missingFor(dish!, stock);
          return (
            <li key={dish!.id} className="flex items-center gap-3 px-4 py-2">
              <span aria-hidden className="text-2xl">{dish!.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{dish!.name}</span>
                <span className="block text-xs text-stone-500">
                  Cooked {cookedWhen(at)}
                  {missing.length > 0 && ` · needs ${missing.map(ingredientName).join(", ")}`}
                </span>
              </span>
              {missing.length === 0 ? (
                <CookModeButton dish={dish!} className="btn-primary min-h-9 shrink-0 px-3 text-sm" label="Cook again" />
              ) : (
                <AddToShoppingButton names={missing.map((id) => ({ name: ingredientName(id), quantity: amountFor(id, servings) }))} label="Add to list" />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
