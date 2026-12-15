"use client";

import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { CookedButton } from "@/components/CookedButton";
import { CookModeButton } from "@/components/CookMode";
import { useServings } from "@/components/ServingsPicker";
import { VideoLink } from "@/components/VideoLink";
import { amountFor } from "@/lib/amounts";
import { cookedWhen } from "@/lib/cooking";
import { ingredientName } from "@/lib/ingredients";
import type { DishOption } from "@/lib/planner";
import { swapName, type Swap } from "@/lib/swaps";
import { useAppState } from "@/lib/store";

export function DishCard({ option, cookedAt, swaps = [], usesUp = [] }: { option: DishOption; cookedAt?: number; swaps?: Swap[]; usesUp?: string[] }) {
  const { dish, missing, liked } = option;
  const servings = useServings();
  const pantryNames = useAppState().pantry.map((p) => p.name);
  // Missing things that something in stock can stand in for don't stop the dish.
  const stillMissing = missing.filter((id) => !swaps.some((s) => s.need === id));
  return (
    <li className="card">
      <div className="flex items-start gap-3">
        <span aria-hidden className="text-3xl">{dish.emoji}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold">
            {dish.name} {liked && <span className="ml-1 inline-block whitespace-nowrap rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">You like this</span>}
          </h3>
          <p className="text-xs text-stone-500">
            {dish.minutes} min{cookedAt !== undefined && ` · Cooked ${cookedWhen(cookedAt)}`}
          </p>
          {usesUp.length > 0 && (
            <p className="mt-1 text-xs font-medium text-amber-800">
              <span aria-hidden>⏰ </span>Uses up your {usesUp.map((id) => ingredientName(id).toLowerCase()).join(" and ")}
            </p>
          )}
          <p className="mt-2 text-sm text-stone-700">{dish.method}</p>
          {swaps.length > 0 && (
            <p className="mt-2 text-sm text-sky-800">
              <span aria-hidden>⇄ </span>
              {swaps.map((s) => `No ${ingredientName(s.need).toLowerCase()}? Use your ${swapName(s.use, pantryNames)}`).join(". ")}.
            </p>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            <VideoLink dish={dish} />
            {stillMissing.length === 0 && <CookModeButton dish={dish} />}
            {stillMissing.length === 0 && <CookedButton dish={dish} />}
          </div>
          {stillMissing.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-amber-800">Missing: {stillMissing.map(ingredientName).join(", ")}</p>
              <AddToShoppingButton names={stillMissing.map((id) => ({ name: ingredientName(id), quantity: amountFor(id, servings) }))} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
