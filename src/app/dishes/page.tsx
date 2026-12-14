"use client";

import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { DISHES, type Dish } from "@/lib/dishes";
import { ingredientName } from "@/lib/ingredients";
import { setPreference, useAppState } from "@/lib/store";

const FILTERS = ["All", "Liked", "Not rated"] as const;

/** A dish matches when the search text is in its name or in the name of anything it needs. */
const matchesSearch = (dish: Dish, needle: string): boolean =>
  needle === "" || dish.name.toLowerCase().includes(needle) || dish.needs.some((id) => ingredientName(id).toLowerCase().includes(needle));

export default function DishesPage() {
  const { prefs } = useAppState();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const likedCount = DISHES.filter((d) => prefs[d.id] === "like").length;
  const shown = DISHES.filter(
    (d) => matchesSearch(d, needle) && (filter === "All" ? true : filter === "Liked" ? prefs[d.id] === "like" : !prefs[d.id]),
  );

  return (
    <>
      <PageHeader title="Dishes">
        Mark what you like and don&apos;t like. Shopping suggestions aim for your likes; dislikes are never suggested. {likedCount} liked so far.
      </PageHeader>

      <input
        type="search"
        aria-label="Search dishes"
        className="field mb-3"
        placeholder="Search dishes or ingredients"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
      />

      <div role="group" aria-label="Filter dishes" className="mb-2 flex gap-2">
        {FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`btn min-h-9 px-3 ${filter === f ? "bg-stone-800 text-white" : "border border-stone-300 bg-white"}`}>
            {f}
          </button>
        ))}
      </div>
      <p className="mb-3 text-xs text-stone-500" aria-live="polite">
        {shown.length} dish{shown.length === 1 ? "" : "es"}
      </p>

      {shown.length === 0 && <p className="text-center text-sm text-stone-600">{needle ? "No dishes match that search." : "No dishes here yet."}</p>}
      <ul className="space-y-3">
        {shown.map((dish) => {
          const pref = prefs[dish.id];
          return (
            <li key={dish.id} className="card flex items-center gap-3">
              <span aria-hidden className="text-3xl">{dish.emoji}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">{dish.name}</h2>
                <p className="text-xs text-stone-500">{dish.minutes} min · {dish.needs.map(ingredientName).join(", ")}</p>
              </div>
              <button aria-label={`Like ${dish.name}`} aria-pressed={pref === "like"} onClick={() => setPreference(dish.id, "like")} className={`btn h-11 w-11 px-0 text-lg ${pref === "like" ? "bg-emerald-700" : "border border-stone-300 bg-white grayscale"}`}>
                👍
              </button>
              <button aria-label={`Dislike ${dish.name}`} aria-pressed={pref === "dislike"} onClick={() => setPreference(dish.id, "dislike")} className={`btn h-11 w-11 px-0 text-lg ${pref === "dislike" ? "bg-red-700" : "border border-stone-300 bg-white grayscale"}`}>
                👎
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
