"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AddToShoppingButton } from "@/components/AddToShoppingButton";
import { CookedButton } from "@/components/CookedButton";
import { CookModeButton } from "@/components/CookMode";
import { PlanDayPicker } from "@/components/PlanDayPicker";
import { IngredientList } from "@/components/IngredientList";
import { ServingsPicker, useServings } from "@/components/ServingsPicker";
import { amountFor } from "@/lib/amounts";
import { DietForm } from "@/components/DietPicker";
import { PageHeader } from "@/components/PageHeader";
import { SwipeToRate } from "@/components/SwipeToRate";
import { showToast } from "@/components/Toaster";
import { VideoLink } from "@/components/VideoLink";
import { cookedWhen } from "@/lib/cooking";
import { type Diet, dietDishes } from "@/lib/diet";
import { SET_SIZE } from "@/lib/discover";
import { DISHES } from "@/lib/dishes";
import { describeMissing, EQUIPMENT_NEEDED, equipmentName, missingEquipment } from "@/lib/equipment";
import { ingredientName } from "@/lib/ingredients";
import { missingFor, stockFrom } from "@/lib/planner";
import { matchesSearch } from "@/lib/search";
import type { Preference } from "@/lib/planner";
import { addToShopping, lastCooked, restorePreference, setDiet, setPreference, showFewerDiscovery, showMoreDiscovery, startDiscovery, useAppState } from "@/lib/store";

const FILTERS = ["For you", "All", "Liked", "Not rated"] as const;
const dishName = (id: string) => DISHES.find((d) => d.id === id)?.name ?? id;

export default function DishesPage() {
  const state = useAppState();
  const { pantry, prefs, equipment, discovery, diet } = state;
  const servings = useServings();
  // Dishes the diet rules out are hidden everywhere on this page.
  const suitable = dietDishes(diet);
  const hiddenForDiet = DISHES.length - suitable.length;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("For you");
  const [search, setSearch] = useState("");
  // The dish whose recipe is showing; tapping a dish opens it, tapping again closes it.
  const [open, setOpen] = useState<string | null>(null);
  const stock = stockFrom(pantry.map((p) => p.name));

  useEffect(() => startDiscovery(), []);

  // A search looks through every dish, whichever filter is on.
  const forYou = filter === "For you" && !search.trim();
  const picks = new Map((discovery?.current ?? []).map((p) => [p.id, p]));
  const setDishes = [...picks.keys()].map((id) => DISHES.find((d) => d.id === id)).filter((d) => d !== undefined);
  // In these views a dish leaves the list once it is rated, and can be swiped to rate.
  const hidesRated = forYou || filter === "Not rated";

  // Where a rated dish leaves the list, the rating can be undone for a few seconds.
  // A new like also offers to put what the dish still needs on My list.
  const rate = (id: string, pref: Preference) => {
    const before = prefs[id];
    setPreference(id, pref);
    if (before === pref) return;
    const dish = DISHES.find((d) => d.id === id);
    const needed =
      pref === "like" && dish
        ? // What is already on My list counts as had: spaghetti there covers "pasta".
          missingFor(dish, stockFrom([...pantry, ...state.shopping.filter((i) => !i.checked)].map((i) => i.name)))
        : [];
    const undo = hidesRated ? () => restorePreference(id, before) : undefined;
    const label = `${pref === "like" ? "👍 Liked" : "👎 Disliked"} ${dishName(id)}`;
    if (needed.length > 0) {
      showToast(`${label}. It still needs ${needed.map(ingredientName).join(", ")}.`, undo, {
        label: needed.length === 1 ? "Add to list" : `Add ${needed.length} to list`,
        run: () => {
          addToShopping(needed.map((n) => ({ name: ingredientName(n), quantity: amountFor(n, servings) })));
          showToast(`🛒 Added ${needed.length === 1 ? ingredientName(needed[0]) : `${needed.length} items`} to My list`);
        },
      });
    } else if (undo) {
      showToast(label, undo);
    }
  };

  // Unrated dishes not on the list yet, which "Show more" can add.
  const moreLeft = suitable.some((d) => !prefs[d.id] && !picks.has(d.id));
  // After "Show more", the last lot added can be taken off again.
  const lastBatch = discovery?.batches?.at(-1) ?? 0;
  const canShowFewer = lastBatch > 0;

  const likedCount = suitable.filter((d) => prefs[d.id] === "like").length;
  const shown = forYou
    ? setDishes.filter((d) => !prefs[d.id])
    : suitable.filter(
        (d) => (filter === "Liked" ? prefs[d.id] === "like" : filter === "Not rated" ? !prefs[d.id] : true) && matchesSearch(d, search),
      );

  return (
    <>
      <PageHeader title="Dishes">
        Mark what you like and don&apos;t like. The For you list leans towards your likes, and shopping suggestions aim for them too; dislikes are never suggested. {likedCount} liked so far.
      </PageHeader>

      {diet === undefined ? (
        <DietFirst />
      ) : (
        <>
      {hiddenForDiet > 0 && (
        <p className="mb-3 text-sm text-stone-600">
          {hiddenForDiet} dish{hiddenForDiet === 1 ? " is" : "es are"} hidden for your diet.{" "}
          <Link href="/pantry#diet-heading" className="font-semibold text-emerald-700 underline">Change</Link>
        </p>
      )}
      <div className="relative mb-3">
        <input
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Search dishes"
          placeholder="Search dishes, ingredients or cuisines"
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

      {forYou && discovery && shown.length > 0 && (
        <div className="mb-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <p className="font-semibold">
            {shown.length} dish{shown.length === 1 ? "" : "es"} to rate · {likedCount} liked
          </p>
          <p className="mt-0.5 hidden font-medium pointer-coarse:block">Swipe right to like 👍, left to dislike 👎.</p>
          <p className="mt-0.5">
            {discovery.current.some((p) => p.because)
              ? "Picked from what you liked, with a few wildcards. Rated dishes leave the list."
              : `A mix of different dishes. Rate the ones you know; each time you show ${SET_SIZE} more, they are picked from what you liked.`}
          </p>
        </div>
      )}
      {forYou && discovery && shown.length === 0 && (
        <div className="card text-center">
          <p className="text-3xl" aria-hidden>🎉</p>
          {moreLeft ? (
            <>
              <p className="mt-1 font-semibold">You&apos;ve rated everything on the list</p>
              <p className="mt-1 text-sm text-stone-600">Show {SET_SIZE} more, picked from what you liked.</p>
            </>
          ) : (
            <p className="mt-1 text-sm text-stone-600">You&apos;ve rated every dish. See them under Liked, or rate them again under All.</p>
          )}
        </div>
      )}
      {!forYou && shown.length === 0 && (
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
            <SwipeToRate key={dish.id} enabled={hidesRated} label={dish.name} onLike={() => rate(dish.id, "like")} onDislike={() => rate(dish.id, "dislike")}>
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
                    <span className="block text-xs text-stone-500">{dish.cuisine} · {dish.minutes} min · {dish.needs.map(ingredientName).join(", ")}</span>
                    {lacking.length > 0 && <span className="mt-0.5 block text-xs font-medium text-amber-800">Needs {describeMissing(lacking)}</span>}
                    {forYou && picks.get(dish.id)?.because && (
                      <span className="mt-0.5 block text-xs text-emerald-800">Because you liked {dishName(picks.get(dish.id)!.because!)}</span>
                    )}
                    {forYou && picks.get(dish.id)?.different && <span className="mt-0.5 block text-xs text-stone-500">Something different</span>}
                  </span>
                  <span aria-hidden className={`text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`}>▾</span>
                </button>
                <button aria-label={`Like ${dish.name}`} aria-pressed={pref === "like"} onClick={() => rate(dish.id, "like")} className={`btn h-11 w-11 shrink-0 px-0 text-lg ${pref === "like" ? "bg-emerald-700" : "border border-stone-300 bg-white grayscale"}`}>
                  👍
                </button>
                <button aria-label={`Dislike ${dish.name}`} aria-pressed={pref === "dislike"} onClick={() => rate(dish.id, "dislike")} className={`btn h-11 w-11 shrink-0 px-0 text-lg ${pref === "dislike" ? "bg-red-700" : "border border-stone-300 bg-white grayscale"}`}>
                  👎
                </button>
              </div>

              {isOpen && (
                <div id={`recipe-${dish.id}`} className="mt-3 space-y-3 border-t border-stone-100 pt-3 text-sm">
                  <div>
                    <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">You need</h3>
                      <ServingsPicker />
                    </div>
                    <IngredientList dish={dish} />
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
                    <VideoLink dish={dish} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <CookModeButton dish={dish} />
                    <CookedButton dish={dish} />
                    <PlanDayPicker dishId={dish.id} />
                    {lastCooked(state, dish.id) !== undefined && (
                      <span className="text-xs text-stone-500">Last cooked {cookedWhen(lastCooked(state, dish.id)!)}</span>
                    )}
                  </div>
                  {missing.length > 0 && (
                    <AddToShoppingButton
                      names={missing.map((id) => ({ name: ingredientName(id), quantity: amountFor(id, servings) }))}
                      label={`Add ${missing.length} missing item${missing.length === 1 ? "" : "s"} to shopping list`}
                    />
                  )}
                </div>
              )}
            </SwipeToRate>
          );
        })}
      </ul>
      {forYou && discovery && (moreLeft || canShowFewer) && (
        <div className="mt-4 flex gap-2">
          {canShowFewer && (
            <button className="btn-quiet flex-1" onClick={showFewerDiscovery}>
              Show {lastBatch} fewer dish{lastBatch === 1 ? "" : "es"}
            </button>
          )}
          {moreLeft && (
            <button className="btn-primary flex-1" onClick={showMoreDiscovery}>
              Show {SET_SIZE} more dishes
            </button>
          )}
        </div>
      )}
        </>
      )}
    </>
  );
}

/** Asked once, before any rating, so the first dishes already suit the person. */
function DietFirst() {
  const [draft, setDraft] = useState<Diet>({ allergies: [], avoid: [] });
  return (
    <section className="card" aria-labelledby="diet-first-heading">
      <h2 id="diet-first-heading" className="text-lg font-semibold">First, anything you don&apos;t eat?</h2>
      <p className="mt-1 mb-4 text-sm text-stone-600">Dishes with these are hidden before you start rating. You can change this later on the Pantry page.</p>
      <DietForm idPrefix="first" value={draft} onChange={setDraft} />
      <div className="mt-4 flex gap-2">
        <button className="btn-quiet flex-1" onClick={() => setDiet({ allergies: [], avoid: [] })}>
          I eat everything
        </button>
        <button className="btn-primary flex-1" onClick={() => setDiet(draft)}>
          Show my dishes
        </button>
      </div>
    </section>
  );
}
