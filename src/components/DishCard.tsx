"use client";

import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { CookedButton } from "@/components/CookedButton";
import { VideoLink } from "@/components/VideoLink";
import { cookedWhen } from "@/lib/cooking";
import { ingredientName } from "@/lib/ingredients";
import type { DishOption } from "@/lib/planner";

export function DishCard({ option, cookedAt }: { option: DishOption; cookedAt?: number }) {
  const { dish, missing, liked } = option;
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
          <p className="mt-2 text-sm text-stone-700">{dish.method}</p>
          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
            <VideoLink dish={dish} />
            {missing.length === 0 && <CookedButton dish={dish} />}
          </div>
          {missing.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="text-sm font-medium text-amber-800">Missing: {missing.map(ingredientName).join(", ")}</p>
              <AddToShoppingButton names={missing.map(ingredientName)} />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
