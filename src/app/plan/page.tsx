"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { CookModeButton } from "@/components/CookMode";
import { PageHeader } from "@/components/PageHeader";
import { ServingsPicker, useServings } from "@/components/ServingsPicker";
import { dietDishes } from "@/lib/diet";
import { DISHES } from "@/lib/dishes";
import { cookableDishes } from "@/lib/equipment";
import { ingredientName } from "@/lib/ingredients";
import { missingFor, stockFrom } from "@/lib/planner";
import { clearWeek, planDay, useAppState } from "@/lib/store";
import { DAYS, today, weekShopping } from "@/lib/week";

const noSubscribe = () => () => {};

const dishName = (id: string) => DISHES.find((d) => d.id === id)?.name ?? id;

export default function PlanPage() {
  const { week, prefs, pantry, shopping, equipment, diet } = useAppState();
  const servings = useServings();
  // The page is built ahead of time, so today is only known once it runs in the browser.
  const now = useSyncExternalStore(noSubscribe, () => today(), () => null);
  const choices = cookableDishes(equipment, dietDishes(diet)).filter((d) => prefs[d.id] !== "dislike");
  const liked = choices.filter((d) => prefs[d.id] === "like");
  const others = choices.filter((d) => prefs[d.id] !== "like");

  const pantryStock = stockFrom(pantry.map((p) => p.name));
  // What is on My list already counts as bought, so the week's shop covers only the rest.
  const stock = stockFrom([...pantry.map((p) => p.name), ...shopping.filter((i) => !i.checked).map((i) => i.name)]);
  const planned = DAYS.map((d) => DISHES.find((x) => x.id === week?.[d.id])).filter((d) => d !== undefined);
  const toBuy = weekShopping(planned, stock, servings);
  const onList = weekShopping(planned, pantryStock, servings).filter((i) => !toBuy.some((t) => t.ingredientId === i.ingredientId));

  return (
    <>
      <PageHeader title="This week">Put dishes on days, then one shop covers them all.</PageHeader>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-stone-600">
        <span className="inline-flex items-center gap-2">Cooking for <ServingsPicker /></span>
        {planned.length > 0 && (
          <button className="font-semibold text-stone-600 underline" onClick={clearWeek}>
            Clear the week
          </button>
        )}
      </div>

      {liked.length === 0 && (
        <p className="mb-3 rounded-xl bg-stone-100 px-4 py-3 text-sm text-stone-700">
          <Link href="/dishes" className="font-semibold text-emerald-700 underline">Like some dishes</Link> and they are listed first here.
        </p>
      )}

      <ul className="card divide-y divide-stone-100 p-0">
        {DAYS.map((day) => {
          const dish = DISHES.find((d) => d.id === week?.[day.id]);
          const missing = dish ? missingFor(dish, pantryStock) : [];
          return (
            <li key={day.id} className={`px-4 py-3 ${day.id === now ? "bg-emerald-50/60" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`day-${day.id}`} className="font-semibold">
                  {day.name}
                  {day.id === now && <span className="ml-2 rounded-full bg-emerald-700 px-2 py-0.5 text-xs text-white">Today</span>}
                </label>
                {dish && (
                  <button aria-label={`Clear ${day.name}`} className="btn min-h-9 px-2 text-stone-500 hover:bg-stone-100" onClick={() => planDay(day.id, undefined)}>
                    ✕
                  </button>
                )}
              </div>
              <select
                id={`day-${day.id}`}
                className="field mt-1 min-h-10 text-sm"
                value={dish?.id ?? ""}
                onChange={(e) => planDay(day.id, e.target.value || undefined)}
              >
                <option value="">Nothing planned</option>
                {liked.length > 0 && (
                  <optgroup label="Dishes you like">
                    {liked.map((d) => (
                      <option key={d.id} value={d.id}>{d.emoji} {d.name}</option>
                    ))}
                  </optgroup>
                )}
                <optgroup label={liked.length > 0 ? "Other dishes" : "Dishes"}>
                  {others.map((d) => (
                    <option key={d.id} value={d.id}>{d.emoji} {d.name}</option>
                  ))}
                </optgroup>
              </select>
              {dish && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  {missing.length === 0 ? (
                    <>
                      <span className="text-emerald-800">✓ Everything is in</span>
                      <CookModeButton dish={dish} />
                    </>
                  ) : (
                    <span className="text-amber-800">Needs {missing.map(ingredientName).join(", ")}</span>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <section className="mt-6" aria-labelledby="week-shop-heading">
        <h2 id="week-shop-heading" className="mb-2 text-lg font-semibold">Shopping for the week</h2>
        {planned.length === 0 ? (
          <p className="card text-sm text-stone-600">Plan some dishes and what they need shows up here.</p>
        ) : toBuy.length === 0 ? (
          <p className="card text-sm text-stone-600">
            {onList.length > 0 ? (
              <>Everything else is already on <Link href="/shopping" className="font-semibold text-emerald-700 underline">My list</Link>.</>
            ) : (
              "You have everything for the week's dishes."
            )}
          </p>
        ) : (
          <div className="card">
            <ul className="divide-y divide-stone-100">
              {toBuy.map((item) => (
                <li key={item.ingredientId} className="flex items-baseline gap-3 py-1.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{ingredientName(item.ingredientId)}</span>
                    <span className="block text-xs text-stone-500">for {item.forDishes.map(dishName).join(", ")}</span>
                  </span>
                  <span className="shrink-0 text-sm text-stone-600">{item.quantity}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3">
              <AddToShoppingButton
                names={toBuy.map((i) => ({ name: ingredientName(i.ingredientId), quantity: i.quantity }))}
                label={`Add all ${toBuy.length} to My list`}
              />
            </div>
            {onList.length > 0 && <p className="mt-2 text-xs text-stone-500">Already on My list: {onList.map((i) => ingredientName(i.ingredientId)).join(", ")}.</p>}
          </div>
        )}
      </section>
    </>
  );
}
