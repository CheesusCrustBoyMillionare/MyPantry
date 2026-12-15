"use client";

import Link from "next/link";
import { useState } from "react";
import { DishCard } from "@/components/DishCard";
import { PageHeader } from "@/components/PageHeader";
import { StaplesChecklist } from "@/components/StaplesChecklist";
import { TonightTabs } from "@/components/TonightTabs";
import { cookedStats, pantryCheckDue } from "@/lib/cooking";
import { dietDishes } from "@/lib/diet";
import { cookableDishes } from "@/lib/equipment";
import { stockFrom, whatCanIMake } from "@/lib/planner";
import { confirmPantry, lastCooked, useAppState } from "@/lib/store";

/** With hundreds of dishes a stocked pantry can match dozens; show the best few first. */
const READY_PREVIEW = 10;

export default function HomePage() {
  const state = useAppState();
  const { pantry, prefs, equipment, diet, cooked, pantryTouchedAt } = state;
  const [showAllReady, setShowAllReady] = useState(false);

  const options = whatCanIMake(stockFrom(pantry.map((p) => p.name)), prefs, cookableDishes(equipment, dietDishes(diet)));
  const ready = options.filter((o) => o.missing.length === 0);
  const close = options.filter((o) => o.missing.length === 1).slice(0, 5);
  const visibleReady = showAllReady ? ready : ready.slice(0, READY_PREVIEW);
  const stats = cookedStats(cooked);
  const checkDays = pantryCheckDue(pantryTouchedAt, pantry.length);

  return (
    <>
      <TonightTabs current="now" />
      <PageHeader title="Tonight">
        {pantry.length === 0
          ? "Tick what is in your kitchen and your first dishes show up straight away."
          : `${pantry.length} item${pantry.length === 1 ? "" : "s"} in stock · ${ready.length} dish${ready.length === 1 ? "" : "es"} you can make right now`}
      </PageHeader>

      {pantry.length === 0 ? (
        <div className="space-y-3">
          <StaplesChecklist heading="What do you have?" compact />
          <div className="flex gap-2">
            <Link href="/scan" className="btn-quiet flex-1">📷 Scan instead</Link>
            <Link href="/setup" className="btn-quiet flex-1">Guided setup</Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {stats.tried > 0 && (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
              🍳 {stats.tried} dish{stats.tried === 1 ? "" : "es"} tried
              {stats.thisWeek > 0 && ` · cooked ${stats.thisWeek} time${stats.thisWeek === 1 ? "" : "s"} this week`}
            </p>
          )}
          {checkDays !== null && (
            <section className="card" aria-label="Pantry check">
              <p className="font-semibold">Still have what is on your list?</p>
              <p className="mt-0.5 text-sm text-stone-600">Your pantry has not changed for {checkDays} days. A quick look keeps your dishes right.</p>
              <div className="mt-3 flex gap-2">
                <button className="btn-primary flex-1" onClick={confirmPantry}>Looks right</button>
                <Link href="/pantry" className="btn-quiet flex-1">Review pantry</Link>
              </div>
            </section>
          )}
          {diet === undefined && (
            <p className="text-sm text-stone-600">
              Anything you don&apos;t eat?{" "}
              <Link href="/pantry#diet-heading" className="font-semibold text-emerald-700 underline">Hide those dishes</Link>
            </p>
          )}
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
