"use client";

import Link from "next/link";
import { useState } from "react";
import { DishCard } from "@/components/DishCard";
import { PageHeader } from "@/components/PageHeader";
import { dietDishes } from "@/lib/diet";
import { cookableDishes } from "@/lib/equipment";
import { stockFrom, whatCanIMake } from "@/lib/planner";
import { lastCooked, useAppState } from "@/lib/store";

/** With hundreds of dishes a stocked pantry can match dozens; show the best few first. */
const READY_PREVIEW = 10;

export default function HomePage() {
  const state = useAppState();
  const { pantry, prefs, equipment, diet } = state;
  const [showAllReady, setShowAllReady] = useState(false);

  const options = whatCanIMake(stockFrom(pantry.map((p) => p.name)), prefs, cookableDishes(equipment, dietDishes(diet)));
  const ready = options.filter((o) => o.missing.length === 0);
  const close = options.filter((o) => o.missing.length === 1).slice(0, 5);
  const visibleReady = showAllReady ? ready : ready.slice(0, READY_PREVIEW);

  return (
    <>
      <PageHeader title="MyPantry">
        {pantry.length === 0
          ? "Start by telling the app what is in your kitchen."
          : `${pantry.length} item${pantry.length === 1 ? "" : "s"} in stock · ${ready.length} dish${ready.length === 1 ? "" : "es"} you can make right now`}
      </PageHeader>

      {pantry.length === 0 ? (
        <div className="card text-center">
          <p className="text-4xl" aria-hidden>👋</p>
          <p className="mt-2 font-semibold">Welcome to MyPantry</p>
          <p className="mt-1 text-sm text-stone-600">Four quick steps: fill your pantry, say what you don&apos;t eat, rate 10 dishes, and see what you can cook tonight.</p>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/setup" className="btn-primary">Get started</Link>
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
              <>
                <ul className="space-y-3">{visibleReady.map((o) => <DishCard key={o.dish.id} option={o} cookedAt={lastCooked(state, o.dish.id)} />)}</ul>
                {ready.length > READY_PREVIEW && (
                  <button className="btn-quiet mt-3 w-full" aria-expanded={showAllReady} onClick={() => setShowAllReady((v) => !v)}>
                    {showAllReady ? "Show fewer" : `Show all ${ready.length} dishes`}
                  </button>
                )}
              </>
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
