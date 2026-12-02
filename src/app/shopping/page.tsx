"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { DISHES } from "@/lib/dishes";
import { ingredientName } from "@/lib/ingredients";
import { planShopping, stockFrom } from "@/lib/planner";
import { addToShopping, moveCheckedToPantry, removeShoppingItem, toggleShoppingItem, useAppState } from "@/lib/store";

const SIZES = [
  { label: "5 items", max: 5 },
  { label: "10 items", max: 10 },
  { label: "15 items", max: 15 },
  { label: "Everything", max: Infinity },
];

const dishName = (id: string) => DISHES.find((d) => d.id === id)?.name ?? id;

export default function ShoppingPage() {
  const { pantry, prefs, shopping } = useAppState();
  const [max, setMax] = useState(10);
  const [manual, setManual] = useState("");

  const likedCount = DISHES.filter((d) => prefs[d.id] === "like").length;
  const plan = planShopping(stockFrom(pantry.map((p) => p.name)), prefs, max);
  const checked = shopping.filter((i) => i.checked).length;

  function addManual(event: React.FormEvent) {
    event.preventDefault();
    addToShopping([manual]);
    setManual("");
  }

  return (
    <>
      <PageHeader title="Shopping">What to buy so you can make the most dishes you like.</PageHeader>

      <section className="card" aria-labelledby="suggest-heading">
        <h2 id="suggest-heading" className="text-lg font-semibold">Suggested trip</h2>

        {likedCount === 0 ? (
          <p className="mt-2 text-sm text-stone-600">
            <Link href="/dishes" className="font-semibold text-emerald-700 underline">Pick some dishes you like</Link> and the app will work out what to buy.
          </p>
        ) : (
          <>
            <div role="group" aria-label="Trip size" className="mt-3 flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button key={s.label} aria-pressed={max === s.max} onClick={() => setMax(s.max)} className={`btn min-h-9 px-3 ${max === s.max ? "bg-stone-800 text-white" : "border border-stone-300 bg-white"}`}>
                  {s.label}
                </button>
              ))}
            </div>

            <p className="mt-3 text-sm text-stone-700">
              {plan.items.length === 0
                ? plan.leftOut.length === 0
                  ? `You can already make all ${likedCount} of your liked dishes. Nothing to buy.`
                  : "No liked dish fits in a trip this small. Try a bigger trip."
                : `Buy ${plan.items.length} item${plan.items.length === 1 ? "" : "s"} to add ${plan.unlocked.length} dish${plan.unlocked.length === 1 ? "" : "es"}: ${plan.alreadyMakeable.length + plan.unlocked.length} of your ${likedCount} liked dishes will be makeable.`}
            </p>

            {plan.items.length > 0 && (
              <>
                <ul className="mt-3 divide-y divide-stone-100">
                  {plan.items.map((item) => (
                    <li key={item.ingredientId} className="py-2">
                      <p className="font-medium">{ingredientName(item.ingredientId)}</p>
                      <p className="text-xs text-stone-500">for {item.forDishes.map(dishName).join(", ")}</p>
                    </li>
                  ))}
                </ul>
                <button className="btn-primary mt-3 w-full" onClick={() => addToShopping(plan.items.map((i) => ingredientName(i.ingredientId)))}>
                  Add all to my list
                </button>
              </>
            )}
            {plan.leftOut.length > 0 && plan.items.length > 0 && (
              <p className="mt-3 text-xs text-stone-500">Not in this trip: {plan.leftOut.map((d) => d.name).join(", ")}.</p>
            )}
          </>
        )}
      </section>

      <section className="mt-6" aria-labelledby="list-heading">
        <h2 id="list-heading" className="mb-2 text-lg font-semibold">My list</h2>
        <form onSubmit={addManual} className="flex gap-2">
          <input aria-label="Add an item to the list" className="field" placeholder="Add an item" value={manual} onChange={(e) => setManual(e.target.value)} />
          <button type="submit" className="btn-quiet" disabled={!manual.trim()}>Add</button>
        </form>

        {shopping.length === 0 ? (
          <p className="mt-4 text-center text-sm text-stone-600">Your list is empty.</p>
        ) : (
          <>
            <ul className="card mt-3 divide-y divide-stone-100 p-0">
              {shopping.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4">
                  <label className="flex min-h-11 flex-1 items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-emerald-700" checked={item.checked} onChange={() => toggleShoppingItem(item.id)} />
                    <span className={item.checked ? "text-stone-400 line-through" : ""}>{item.name}</span>
                  </label>
                  <button aria-label={`Remove ${item.name}`} className="btn min-h-9 px-2 text-stone-500 hover:bg-stone-100 hover:text-red-700" onClick={() => removeShoppingItem(item.id)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button className="btn-primary mt-3 w-full" disabled={checked === 0} onClick={moveCheckedToPantry}>
              {checked === 0 ? "Tick items as you buy them" : `Move ${checked} bought item${checked === 1 ? "" : "s"} to pantry`}
            </button>
          </>
        )}
      </section>
    </>
  );
}
