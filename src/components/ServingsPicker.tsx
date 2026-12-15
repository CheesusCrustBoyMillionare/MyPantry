"use client";

import { DEFAULT_SERVINGS, MAX_SERVINGS, MIN_SERVINGS } from "@/lib/amounts";
import { setServings, useAppState } from "@/lib/store";

/** How many people the meal is for; amounts and the shopping list scale to it. */
export function useServings(): number {
  return useAppState().servings ?? DEFAULT_SERVINGS;
}

export function ServingsPicker({ large }: { large?: boolean }) {
  const servings = useServings();
  const size = large ? "h-12 w-12 text-2xl" : "h-9 w-9 text-lg";
  return (
    <div role="group" aria-label="How many people" className="inline-flex items-center gap-2">
      <button
        className={`btn ${size} border border-stone-300 bg-white px-0`}
        aria-label="One person fewer"
        disabled={servings <= MIN_SERVINGS}
        onClick={() => setServings(servings - 1)}
      >
        −
      </button>
      <span aria-live="polite" className={`min-w-20 text-center font-semibold ${large ? "text-lg" : "text-sm"}`}>
        {servings} {servings === 1 ? "person" : "people"}
      </span>
      <button
        className={`btn ${size} border border-stone-300 bg-white px-0`}
        aria-label="One person more"
        disabled={servings >= MAX_SERVINGS}
        onClick={() => setServings(servings + 1)}
      >
        +
      </button>
    </div>
  );
}
