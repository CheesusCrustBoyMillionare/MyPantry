"use client";

import Link from "next/link";
import { useState } from "react";
import { NearbyStores } from "@/components/NearbyStores";
import { ServingsPicker, useServings } from "@/components/ServingsPicker";
import { amountFor } from "@/lib/amounts";
import { PageHeader } from "@/components/PageHeader";
import { AMAZON_STORES, amazonSearchUrl, amazonStore } from "@/lib/amazon";
import { DISHES } from "@/lib/dishes";
import { dietDishes } from "@/lib/diet";
import { canCook, cookableDishes } from "@/lib/equipment";
import { ingredientName } from "@/lib/ingredients";
import { planShopping, type ShoppingPlan, stockFrom } from "@/lib/planner";
import { byAisle } from "@/lib/aisles";
import { showToast } from "@/components/Toaster";
import {
  addToShopping,
  buyShoppingItem,
  moveCheckedToPantry,
  removeShoppingItem,
  setAmazonStore,
  useAppState,
} from "@/lib/store";

const SIZES = [
  { label: "Up to 5", max: 5 },
  { label: "Up to 10", max: 10 },
  { label: "Up to 15", max: 15 },
  { label: "All", max: 999 },
];

const dishName = (id: string) => DISHES.find((d) => d.id === id)?.name ?? id;

export default function ShoppingPage() {
  const {
    pantry,
    prefs,
    shopping,
    equipment,
    diet,
    amazonStore: storeId,
  } = useAppState();
  // Dishes the diet rules out are never planned for, even if they were liked before.
  const suitable = dietDishes(diet);
  const [max, setMax] = useState(10);
  const [manual, setManual] = useState("");

  const likedCount = suitable.filter((d) => prefs[d.id] === "like").length;
  // What is already on the list counts as bought, so suggestions only cover the rest.
  const toBuy = shopping.filter((i) => !i.checked);
  const stock = stockFrom([
    ...pantry.map((p) => p.name),
    ...toBuy.map((i) => i.name),
  ]);
  const plan = planShopping(
    stock,
    prefs,
    max,
    cookableDishes(equipment, suitable),
  );
  const cantCook = suitable.filter(
    (d) => prefs[d.id] === "like" && !canCook(d, equipment),
  );
  const checked = shopping.filter((i) => i.checked).length;
  const suggested = plan.items.map((i) => ingredientName(i.ingredientId));

  // Going through the list on Amazon: which items have been opened there this visit.
  const store = amazonStore(storeId);
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  // Wait until the browser has followed the link: changing it first would open the next item instead.
  const markOpened = (id: string) =>
    setTimeout(() => setOpened((current) => new Set(current).add(id)), 0);
  const nextOnAmazon = toBuy.find((i) => !opened.has(i.id));
  const openedCount = toBuy.filter((i) => opened.has(i.id)).length;

  function addManual(event: React.FormEvent) {
    event.preventDefault();
    addToShopping([manual]);
    setManual("");
  }

  // Ticking an item off puts it straight into the pantry.
  function buy(id: string, name: string) {
    const undo = buyShoppingItem(id);
    showToast(`✓ ${name} is in your pantry`, undo);
  }

  return (
    <>
      <PageHeader title="Shopping">
        Your list, sorted by aisle, with suggestions for the dishes you like.
        Tick things off as you buy them and they go into your pantry.
      </PageHeader>

      <section aria-labelledby="list-heading">
        <h2 id="list-heading" className="mb-2 text-lg font-semibold">
          My list
        </h2>
        <Link href="/plan" className="mb-3 inline-block text-sm font-semibold text-emerald-700 underline">
          📅 Plan the week and shop for it in one go
        </Link>
        <form onSubmit={addManual} className="flex gap-2">
          <input
            aria-label="Add an item to the list"
            className="field"
            placeholder="Add an item"
            value={manual}
            onChange={(e) => setManual(e.target.value)}
          />
          <button type="submit" className="btn-quiet" disabled={!manual.trim()}>
            Add
          </button>
        </form>

        {toBuy.length === 0 ? (
          <p className="mt-4 text-center text-sm text-stone-600">
            {checked > 0
              ? "Everything on your list is bought."
              : suggested.length > 0
                ? "Your list is empty. Add from the suggestions below."
                : "Your list is empty."}
          </p>
        ) : (
          <div className="card mt-3 p-0">
            {byAisle(toBuy, (i) => i.name).map(({ aisle, items }) => (
              <div key={aisle}>
                <h3 className="border-b border-stone-100 bg-stone-50 px-4 py-1.5 text-xs font-semibold tracking-wide text-stone-500 uppercase first:rounded-t-2xl">
                  {aisle}
                </h3>
                <ul className="divide-y divide-stone-100">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 px-4">
                      <label className="flex min-h-11 flex-1 items-center gap-3">
                        <input
                          type="checkbox"
                          className="h-5 w-5 accent-emerald-700"
                          checked={false}
                          onChange={() => buy(item.id, item.name)}
                        />
                        <span>
                          {item.name}
                          {item.quantity && <span className="ml-1.5 text-sm text-stone-500">{item.quantity}</span>}
                        </span>
                        <span className="sr-only">
                          : tick when bought to put it in your pantry
                        </span>
                      </label>
                      <a
                        href={amazonSearchUrl(item.name, store)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => markOpened(item.id)}
                        className={`btn min-h-9 px-2 text-xs ${opened.has(item.id) ? "text-stone-400" : "text-stone-700 hover:bg-amber-50"}`}
                      >
                        {opened.has(item.id) ? "✓ Amazon" : "Amazon ↗"}
                        <span className="sr-only">
                          : find {item.name} on {store.name} (opens in a new
                          tab)
                        </span>
                      </a>
                      <button
                        aria-label={`Remove ${item.name}`}
                        className="btn min-h-9 px-2 text-stone-500 hover:bg-stone-100 hover:text-red-700"
                        onClick={() => removeShoppingItem(item.id)}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Lists saved before ticking moved things straight in may still hold ticked items. */}
        {checked > 0 && (
          <button
            className="btn-quiet mt-3 w-full"
            onClick={moveCheckedToPantry}
          >
            Move {checked} ticked item{checked === 1 ? "" : "s"} to pantry
          </button>
        )}

        <Suggestions
          likedCount={likedCount}
          plan={plan}
          cantCook={cantCook.map((d) => d.name)}
          max={max}
          setMax={setMax}
        />
        {toBuy.length > 0 && (
          <section className="card mt-4" aria-labelledby="amazon-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 id="amazon-heading" className="font-semibold">
                Shop on Amazon
              </h3>
              <select
                aria-label="Amazon store"
                className="field min-h-9 w-auto py-1 text-sm"
                value={store.id}
                onChange={(e) => setAmazonStore(e.target.value)}
              >
                {AMAZON_STORES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-1 text-sm text-stone-600">
              Opens {store.name.split(" ")[0]}&apos;s grocery search for each
              item in a new tab. Pick the one you want and add it to your{" "}
              {store.cart} there, then come back for the next. Tick items off
              here once they arrive.
            </p>
            {nextOnAmazon ? (
              <a
                href={amazonSearchUrl(nextOnAmazon.name, store)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => markOpened(nextOnAmazon.id)}
                className="btn mt-3 w-full bg-amber-400 text-stone-900 hover:bg-amber-500"
              >
                {openedCount === 0 ? "Start" : "Next"}: find {nextOnAmazon.name}{" "}
                ({openedCount + 1} of {toBuy.length}) ↗
              </a>
            ) : (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                <span>
                  All {toBuy.length} items opened on Amazon. Check your{" "}
                  {store.cart} there to finish.
                </span>
                <button
                  className="font-semibold underline"
                  onClick={() => setOpened(new Set())}
                >
                  Start again
                </button>
              </div>
            )}
          </section>
        )}
      </section>

      <NearbyStores />
    </>
  );
}

/** Items to buy for the most liked dishes, shown under My list ready to add with a tap. */
function Suggestions({
  likedCount,
  plan,
  cantCook,
  max,
  setMax,
}: {
  likedCount: number;
  plan: ShoppingPlan;
  cantCook: string[];
  max: number;
  setMax: (max: number) => void;
}) {
  const servings = useServings();
  const names = plan.items.map((i) => ingredientName(i.ingredientId));
  // Enough of each for one of its dishes, for the number of people eating.
  const amounts = plan.items.map((i) => amountFor(i.ingredientId, servings));
  const items = names.map((name, index) => ({ name, quantity: amounts[index] }));
  return (
    <section
      className="mt-6 rounded-2xl border-2 border-dashed border-stone-300 p-4"
      aria-labelledby="suggest-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="suggest-heading" className="font-semibold">
          Suggested for dishes you like
        </h3>
        {likedCount > 0 && (
          <select
            aria-label="How many to suggest"
            className="field min-h-9 w-auto py-1 text-sm"
            value={max}
            onChange={(e) => setMax(Number(e.target.value))}
          >
            {SIZES.map((s) => (
              <option key={s.label} value={s.max}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </div>

      {likedCount > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-stone-600">
          Amounts for <ServingsPicker />
        </div>
      )}

      {likedCount === 0 ? (
        <p className="mt-2 text-sm text-stone-600">
          <Link
            href="/dishes"
            className="font-semibold text-emerald-700 underline"
          >
            Like some dishes
          </Link>{" "}
          and what they need shows up here.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-stone-600">
            {plan.items.length === 0
              ? plan.leftOut.length === 0
                ? cantCook.length > 0
                  ? "Your pantry and list cover every liked dish your equipment allows."
                  : `Your pantry and list cover all ${likedCount} of your liked dishes.`
                : "No liked dish fits in so few items. Suggest more."
              : `${plan.items.length} more item${plan.items.length === 1 ? "" : "s"} would let you make ${plan.unlocked.length} more liked dish${plan.unlocked.length === 1 ? "" : "es"}.`}
          </p>
          {plan.items.length > 0 && (
            <>
              <ul className="mt-2 divide-y divide-stone-200">
                {plan.items.map((item, index) => (
                  <li
                    key={item.ingredientId}
                    className="flex min-h-11 items-center gap-3 py-1.5"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{names[index]}</span>
                      <span className="block text-xs text-stone-500">
                        {amounts[index]} · for {item.forDishes.map(dishName).join(", ")}
                      </span>
                    </span>
                    <button
                      className="btn-quiet min-h-9 shrink-0 px-3 text-sm"
                      aria-label={`Add ${names[index]} to my list`}
                      onClick={() => addToShopping([items[index]])}
                    >
                      + Add
                    </button>
                  </li>
                ))}
              </ul>
              {plan.items.length > 1 && (
                <button
                  className="btn-primary mt-3 w-full"
                  onClick={() => addToShopping(items)}
                >
                  Add all {plan.items.length} to my list
                </button>
              )}
            </>
          )}
          {cantCook.length > 0 && (
            <p className="mt-3 text-xs text-stone-500">
              Skipped for your equipment: {cantCook.join(", ")}.{" "}
              <Link href="/pantry" className="underline">
                Change equipment
              </Link>
            </p>
          )}
          {plan.leftOut.length > 0 && plan.items.length > 0 && (
            <p className="mt-3 text-xs text-stone-500">
              Not covered yet: {plan.leftOut.map((d) => d.name).join(", ")}.
            </p>
          )}
        </>
      )}
    </section>
  );
}
