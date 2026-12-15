"use client";

import Link from "next/link";
import { CookModeButton } from "@/components/CookMode";
import { DISHES } from "@/lib/dishes";
import { missingFor, stockFrom } from "@/lib/planner";
import { useAppState } from "@/lib/store";
import { DAYS, today } from "@/lib/week";

/** On the home page: tonight's planned dish, or a way into planning the week. */
export function WeekCard() {
  const { week, pantry } = useAppState();
  const planned = DAYS.filter((d) => week?.[d.id]).length;
  const tonight = DISHES.find((d) => d.id === week?.[today()]);
  if (!tonight) {
    return (
      <Link href="/plan" className="card flex items-center gap-3 hover:bg-stone-50">
        <span aria-hidden className="text-2xl">📅</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{planned > 0 ? `This week: ${planned} dish${planned === 1 ? "" : "es"} planned` : "Plan the week"}</span>
          <span className="block text-sm text-stone-600">{planned > 0 ? "Nothing planned for tonight." : "Put dishes on days, then do one shop for them all."}</span>
        </span>
        <span aria-hidden className="text-stone-400">›</span>
      </Link>
    );
  }
  const ready = missingFor(tonight, stockFrom(pantry.map((p) => p.name))).length === 0;
  return (
    <section className="card" aria-labelledby="tonight-heading">
      <p className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">Tonight</p>
      <div className="mt-1 flex items-center gap-3">
        <span aria-hidden className="text-3xl">{tonight.emoji}</span>
        <h2 id="tonight-heading" className="min-w-0 flex-1 font-semibold">{tonight.name}</h2>
        {ready && <CookModeButton dish={tonight} className="btn-primary min-h-9 shrink-0 px-3 text-sm" label="Start" />}
      </div>
      <Link href="/plan" className="mt-2 inline-block text-sm font-semibold text-emerald-700 underline">
        {ready ? "See the week" : "Not everything is in: see the week's shopping"}
      </Link>
    </section>
  );
}
