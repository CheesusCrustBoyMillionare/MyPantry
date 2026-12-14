"use client";

import Link from "next/link";
import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { CookedButton } from "@/components/CookedButton";
import { PageHeader } from "@/components/PageHeader";
import { VideoLink } from "@/components/VideoLink";
import { cookedWhen } from "@/lib/cooking";
import { dietDishes } from "@/lib/diet";
import { cookableDishes } from "@/lib/equipment";
import { ingredientName } from "@/lib/ingredients";
import { stockFrom, whatCanIMake, type DishOption } from "@/lib/planner";
import { lastCooked, useAppState } from "@/lib/store";

function DishCard({ option, cookedAt }: { option: DishOption; cookedAt?: number }) {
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

export default function HomePage() {
  const state = useAppState();
  const { pantry, prefs, equipment, diet } = state;

  const options = whatCanIMake(stockFrom(pantry.map((p) => p.name)), prefs, cookableDishes(equipment, dietDishes(diet)));
  const ready = options.filter((o) => o.missing.length === 0);
  const close = options.filter((o) => o.missing.length === 1).slice(0, 5);

  return (
    <>
      <PageHeader title="MyPantry">
        {pantry.length === 0
          ? "Start by telling the app what is in your kitchen."
          : `${pantry.length} item${pantry.length === 1 ? "" : "s"} in stock · ${ready.length} dish${ready.length === 1 ? "" : "es"} you can make right now`}
      </PageHeader>

      {pantry.length === 0 ? (
        <div className="card text-center">
          <p className="text-4xl" aria-hidden>📷</p>
          <p className="mt-2 font-semibold">Your pantry is empty</p>
          <p className="mt-1 text-sm text-stone-600">Take a photo of your cupboard or fridge and the app will list what it sees.</p>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/scan" className="btn-primary">Scan my kitchen</Link>
            <Link href="/pantry" className="btn-quiet">Add items by hand</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <section aria-labelledby="ready-heading">
            <h2 id="ready-heading" className="mb-2 text-lg font-semibold">You can make these now</h2>
            {ready.length === 0 ? (
              <p className="card text-sm text-stone-600">
                Nothing matches what you have in stock yet. The dishes below are one item away, or{" "}
                <Link href="/shopping" className="font-semibold text-emerald-700 underline">plan a shopping trip</Link>.
              </p>
            ) : (
              <ul className="space-y-3">{ready.map((o) => <DishCard key={o.dish.id} option={o} cookedAt={lastCooked(state, o.dish.id)} />)}</ul>
            )}
          </section>
  
          {close.length > 0 && (
            <section aria-labelledby="close-heading">
              <h2 id="close-heading" className="mb-2 text-lg font-semibold">One item away</h2>
              <ul className="space-y-3">{close.map((o) => <DishCard key={o.dish.id} option={o} cookedAt={lastCooked(state, o.dish.id)} />)}</ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
