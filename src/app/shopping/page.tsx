"use client";

import Link from "next/link";
import { useState } from "react";
import { NearbyStores } from "@/components/NearbyStores";
import { PageHeader } from "@/components/PageHeader";
import { AMAZON_STORES, amazonSearchUrl, amazonStore } from "@/lib/amazon";
import { DISHES } from "@/lib/dishes";
import { dietDishes } from "@/lib/diet";
import { canCook, cookableDishes } from "@/lib/equipment";
import { ingredientName } from "@/lib/ingredients";
import { planShopping, stockFrom } from "@/lib/planner";
import { addToShopping, moveCheckedToPantry, removeShoppingItem, setAmazonStore, toggleShoppingItem, useAppState } from "@/lib/store";

const SIZES = [
  { label: "5 items", max: 5 },
  { label: "10 items", max: 10 },
  { label: "15 items", max: 15 },
  { label: "Everything", max: Infinity },
];

const dishName = (id: string) => DISHES.find((d) => d.id === id)?.name ?? id;

export default function ShoppingPage() {
  const { pantry, prefs, shopping, equipment, diet, amazonStore: storeId } = useAppState();
  // Dishes the diet rules out are never planned for, even if they were liked before.
  const suitable = dietDishes(diet);
  const [max, setMax] = useState(10);
  const [manual, setManual] = useState("");
  // Suggestions start unticked; ticks are kept by ingredient so switching trip size keeps them.
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());

  const likedCount = suitable.filter((d) => prefs[d.id] === "like").length;
  const plan = planShopping(stockFrom(pantry.map((p) => p.name)), prefs, max, cookableDishes(equipment, suitable));
  const cantCook = suitable.filter((d) => prefs[d.id] === "like" && !canCook(d, equipment));
  const checked = shopping.filter((i) => i.checked).length;
  const picked = plan.items.filter((i) => ticked.has(i.ingredientId));
  const allPicked = plan.items.length > 0 && picked.length === plan.items.length;

  // Going through the list on Amazon: which items have been opened there this visit.
  const store = amazonStore(storeId);
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  // Wait until the browser has followed the link: changing it first would open the next item instead.
  const markOpened = (id: string) => setTimeout(() => setOpened((current) => new Set(current).add(id)), 0);
  const toBuy = shopping.filter((i) => !i.checked);
  const nextOnAmazon = toBuy.find((i) => !opened.has(i.id));
  const openedCount = toBuy.filter((i) => opened.has(i.id)).length;

  function toggleSuggestion(id: string) {
    setTicked((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function addPicked() {
    addToShopping(picked.map((i) => ingredientName(i.ingredientId)));
    setTicked(new Set());
  }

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
                  ? cantCook.length > 0
                    ? "You can already make every liked dish your equipment allows. Nothing to buy."
                    : `You can already make all ${likedCount} of your liked dishes. Nothing to buy.`
                  : "No liked dish fits in a trip this small. Try a bigger trip."
                : `Buy ${plan.items.length} item${plan.items.length === 1 ? "" : "s"} to add ${plan.unlocked.length} dish${plan.unlocked.length === 1 ? "" : "es"}: ${plan.alreadyMakeable.length + plan.unlocked.length} of your ${likedCount} liked dishes will be makeable.`}
            </p>

            {plan.items.length > 0 && (
              <>
                <button
                  className="btn-quiet mt-3 min-h-9 px-3 text-sm"
                  onClick={() => setTicked(allPicked ? new Set() : new Set(plan.items.map((i) => i.ingredientId)))}
                >
                  {allPicked ? "Untick all" : "Tick all"}
                </button>
                <ul className="mt-2 divide-y divide-stone-100">
                  {plan.items.map((item) => {
                    const on = ticked.has(item.ingredientId);
                    return (
                      <li key={item.ingredientId}>
                        <label className="-mx-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-stone-50">
                          <input type="checkbox" className="h-5 w-5 shrink-0 accent-emerald-700" checked={on} onChange={() => toggleSuggestion(item.ingredientId)} />
                          <span>
                            <span className="block font-medium">{ingredientName(item.ingredientId)}</span>
                            <span className="block text-xs text-stone-500">for {item.forDishes.map(dishName).join(", ")}</span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <button className="btn-primary mt-3 w-full" disabled={picked.length === 0} onClick={addPicked}>
                  {picked.length === 0
                    ? "Tick the items you want"
                    : allPicked
                      ? "Add all to my list"
                      : `Add ${picked.length} item${picked.length === 1 ? "" : "s"} to my list`}
                </button>
              </>
            )}
            {cantCook.length > 0 && (
              <p className="mt-3 text-xs text-stone-500">
                Skipped for your equipment: {cantCook.map((d) => d.name).join(", ")}.{" "}
                <Link href="/pantry" className="underline">Change equipment</Link>
              </p>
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
                  {!item.checked && (
                    <a
                      href={amazonSearchUrl(item.name, store)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => markOpened(item.id)}
                      className={`btn min-h-9 px-2 text-xs ${opened.has(item.id) ? "text-stone-400" : "text-stone-700 hover:bg-amber-50"}`}
                    >
                      {opened.has(item.id) ? "✓ Amazon" : "Amazon ↗"}
                      <span className="sr-only">: find {item.name} on {store.name} (opens in a new tab)</span>
                    </a>
                  )}
                  <button aria-label={`Remove ${item.name}`} className="btn min-h-9 px-2 text-stone-500 hover:bg-stone-100 hover:text-red-700" onClick={() => removeShoppingItem(item.id)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button className="btn-primary mt-3 w-full" disabled={checked === 0} onClick={moveCheckedToPantry}>
              {checked === 0 ? "Tick items as you buy them" : `Move ${checked} bought item${checked === 1 ? "" : "s"} to pantry`}
            </button>

            {toBuy.length > 0 && (
              <section className="card mt-4" aria-labelledby="amazon-heading">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 id="amazon-heading" className="font-semibold">Shop on Amazon</h3>
                  <select aria-label="Amazon store" className="field min-h-9 w-auto py-1 text-sm" value={store.id} onChange={(e) => setAmazonStore(e.target.value)}>
                    {AMAZON_STORES.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 text-sm text-stone-600">
                  Opens {store.name.split(" ")[0]}&apos;s grocery search for each item in a new tab. Pick the one you want and add it to your {store.cart} there, then
                  come back for the next. Tick items off here once they arrive.
                </p>
                {nextOnAmazon ? (
                  <a
                    href={amazonSearchUrl(nextOnAmazon.name, store)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => markOpened(nextOnAmazon.id)}
                    className="btn mt-3 w-full bg-amber-400 text-stone-900 hover:bg-amber-500"
                  >
                    {openedCount === 0 ? "Start" : "Next"}: find {nextOnAmazon.name} ({openedCount + 1} of {toBuy.length}) ↗
                  </a>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                    <span>All {toBuy.length} items opened on Amazon. Check your {store.cart} there to finish.</span>
                    <button className="font-semibold underline" onClick={() => setOpened(new Set())}>Start again</button>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </section>

      <NearbyStores />
    </>
  );
}
