"use client";

import { amountFor } from "@/lib/amounts";
import { avoidedIngredients } from "@/lib/diet";
import type { Dish } from "@/lib/dishes";
import { ingredientName } from "@/lib/ingredients";
import { stockFrom } from "@/lib/planner";
import { useAppState } from "@/lib/store";
import { swapName, swapsFor } from "@/lib/swaps";
import { useServings } from "./ServingsPicker";

/** What a dish needs, with amounts for the number of people, what is in stock, and swaps. */
export function IngredientList({ dish, large }: { dish: Dish; large?: boolean }) {
  const { pantry, diet } = useAppState();
  const servings = useServings();
  const stock = stockFrom(pantry.map((p) => p.name));
  const swaps = new Map(swapsFor(dish, stock, avoidedIngredients(diet)).map((s) => [s.need, s.use]));
  return (
    <ul className={large ? "space-y-2 text-lg" : "space-y-0.5"}>
      {dish.needs.map((id) => {
        const have = stock.has(id);
        const swap = swaps.get(id);
        return (
          <li key={id} className="flex items-baseline gap-2">
            <span aria-hidden className={have ? "text-emerald-700" : swap ? "text-sky-700" : "text-stone-300"}>{have ? "✓" : swap ? "⇄" : "○"}</span>
            <span className="min-w-0 flex-1">
              {ingredientName(id)}
              {!have && !swap && <span className="ml-1.5 text-xs text-amber-800">not in pantry</span>}
              {swap && (
                <span className={`block text-sky-800 ${large ? "text-base" : "text-xs"}`}>
                  None in? Use your {swapName(swap, pantry.map((p) => p.name))} instead
                </span>
              )}
            </span>
            <span className={`shrink-0 text-stone-500 ${large ? "text-base" : "text-xs"}`}>{amountFor(id, servings)}</span>
          </li>
        );
      })}
    </ul>
  );
}
