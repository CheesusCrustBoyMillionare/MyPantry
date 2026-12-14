"use client";

import { addToShopping, allOnShoppingList, useAppState } from "@/lib/store";

/** Adds items to the shopping list; turns green once they are all on it. */
export function AddToShoppingButton({ names, label = "Add to shopping list" }: { names: string[]; label?: string }) {
  const { shopping } = useAppState();
  const onList = allOnShoppingList(shopping, names);
  if (onList) {
    return (
      <span role="status" className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-emerald-700 bg-emerald-700 px-3 text-xs font-semibold text-white">
        <span aria-hidden>✓</span> In your shopping list
      </span>
    );
  }
  return (
    <button className="btn-quiet min-h-9 px-3 text-xs" onClick={() => addToShopping(names)}>
      {label}
    </button>
  );
}
