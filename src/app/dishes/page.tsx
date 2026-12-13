"use client";

import { useState } from "react";
import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { PageHeader } from "@/components/PageHeader";
import { DISHES } from "@/lib/dishes";
import { describeMissing, EQUIPMENT_NEEDED, equipmentName, missingEquipment } from "@/lib/equipment";
import { ingredientName } from "@/lib/ingredients";
import { stockFrom } from "@/lib/planner";
import { matchesSearch } from "@/lib/search";
import { setPreference, useAppState } from "@/lib/store";

const FILTERS = ["All", "Liked", "Not rated"] as const;

export default function DishesPage() {
  const { pantry, prefs, equipment } = useAppState();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [search, setSearch] = useState("");
  // The dish whose recipe is showing; tapping a dish opens it, tapping again closes it.
  const [open, setOpen] = useState<string | null>(null);
  const stock = stockFrom(pantry.map((p) => p.name));

  const likedCount = DISHES.filter((d) => prefs[d.id] === "like").length;
  const shown = DISHES.filter(
    (d) => (filter === "All" ? true : filter === "Liked" ? prefs[d.id] === "like" : !prefs[d.id]) && matchesSearch(d, search),
  );

  return (
    <>
      <PageHeader title="Dishes">
        Mark what you like and don&apos;t like. Shopping suggestions aim for your likes; dislikes are never suggested. {likedCount} liked so far.
      </PageHeader>

      <div className="relative mb-3">
        <input
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Search dishes"
          placeholder="Search dishes or ingredients"
          className="field pr-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button aria-label="Clear search" className="absolute top-1/2 right-1 h-9 w-9 -translate-y-1/2 rounded-full text-stone-500 hover:bg-stone-100" onClick={() => setSearch("")}>
            ✕
          </button>
        )}
      </div>

      <div role="group" aria-label="Filter dishes" className="mb-4 flex gap-2">
        {FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)} className={`btn min-h-9 px-3 ${filter === f ? "bg-stone-800 text-white" : "border border-stone-300 bg-white"}`}>
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="text-center text-sm text-stone-600">{search.trim() ? `No dishes match "${search.trim()}".` : "No dishes here yet."}</p>
      )}
      <ul className="space-y-3">
        {shown.map((dish) => {
          const pref = prefs[dish.id];
          const isOpen = open === dish.id;
          const missing = dish.needs.filter((id) => !stock.has(id));
          const lacking = missingEquipment(dish, equipment);
          const needsKit = EQUIPMENT_NEEDED[dish.id] ?? [];
          return (
            <li key={dish.id} className="card">
              <div className="flex items-center gap-3">
                <button
                  aria-expanded={isOpen}
                  aria-controls={`recipe-${dish.id}`}
                  onClick={() => setOpen(isOpen ? null : dish.id)}
                  className="-m-2 flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left hover:bg-stone-50"
                >
                  <span aria-hidden className="text-3xl">{dish.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{dish.name}</span>
                    <span className="block text-xs text-stone-500">{dish.minutes} min · {dish.needs.map(ingredientName).join(", ")}</span>
                    {lacking.length > 0 && <span className="mt-0.5 block text-xs font-medium text-amber-800">Needs {describeMissing(lacking)}</span>}
                  </span>
                  <span aria-hidden className={`text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`}>▾</span>
                </button>
                <button aria-label={`Like ${dish.name}`} aria-pressed={pref === "like"} onClick={() => setPreference(dish.id, "like")} className={`btn h-11 w-11 shrink-0 px-0 text-lg ${pref === "like" ? "bg-emerald-700" : "border border-stone-300 bg-white grayscale"}`}>
                  👍
                </button>
                <button aria-label={`Dislike ${dish.name}`} aria-pressed={pref === "dislike"} onClick={() => setPreference(dish.id, "dislike")} className={`btn h-11 w-11 shrink-0 px-0 text-lg ${pref === "dislike" ? "bg-red-700" : "border border-stone-300 bg-white grayscale"}`}>
                  👎
                </button>
              </div>

              {isOpen && (
                <div id={`recipe-${dish.id}`} className="mt-3 space-y-3 border-t border-stone-100 pt-3 text-sm">
                  <div>
                    <h3 className="mb-1 font-semibold">You need</h3>
                    <ul className="space-y-0.5">
                      {dish.needs.map((id) => (
                        <li key={id} className="flex items-center gap-2">
                          <span aria-hidden className={stock.has(id) ? "text-emerald-700" : "text-stone-300"}>{stock.has(id) ? "✓" : "○"}</span>
                          <span>{ingredientName(id)}</span>
                          {!stock.has(id) && <span className="text-xs text-amber-800">not in pantry</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {needsKit.length > 0 && (
                    <p className="text-stone-600">
                      <span className="font-semibold text-stone-800">Equipment:</span>{" "}
                      {needsKit.map((anyOf) => anyOf.map(equipmentName).join(" or ")).join(", ")}
                    </p>
                  )}
                  {dish.optional && dish.optional.length > 0 && (
                    <p className="text-stone-600">
                      <span className="font-semibold text-stone-800">Nice to add:</span> {dish.optional.map(ingredientName).join(", ")}
                    </p>
                  )}
                  <div>
                    <h3 className="mb-1 font-semibold">How to make it</h3>
                    <p className="text-stone-700">{dish.method}</p>
                  </div>
                  {missing.length > 0 && (
                    <AddToShoppingButton
                      names={missing.map(ingredientName)}
                      label={`Add ${missing.length} missing item${missing.length === 1 ? "" : "s"} to shopping list`}
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
