"use client";

import { useState } from "react";
import { ingredientCategory, ingredientName } from "@/lib/ingredients";
import { stockFrom } from "@/lib/planner";
import { addToPantry, useAppState } from "@/lib/store";

/** Everyday items most kitchens have, grouped, so they can be ticked instead of typed or scanned. */
export const STAPLE_GROUPS: { name: string; ids: string[] }[] = [
  { name: "Pasta, rice and noodles", ids: ["spaghetti", "penne", "basmati-rice", "long-grain-rice", "egg-noodles", "rice-noodles"] },
  { name: "Oils and sauces", ids: ["olive-oil", "vegetable-oil", "sesame-oil", "soy-sauce", "white-wine-vinegar", "balsamic-vinegar"] },
  { name: "Baking", ids: ["plain-flour", "self-raising-flour", "caster-sugar", "brown-sugar", "oats", "honey"] },
  { name: "Tins and stock", ids: ["canned-tomatoes", "chickpeas", "coconut-milk", "chicken-stock", "vegetable-stock"] },
  { name: "Fridge", ids: ["egg", "semi-skimmed-milk", "butter", "cheddar", "greek-yoghurt", "chicken-breast"] },
  { name: "Vegetables", ids: ["onion", "garlic", "potato", "carrot", "tomato", "lemon"] },
  { name: "Herbs and spices", ids: ["oregano", "thyme", "chilli-flakes", "smoked-paprika", "cumin", "curry-powder"] },
];

const fridge = (id: string) => ["Dairy & eggs", "Meat & fish"].includes(ingredientCategory(id) ?? "");

/** A one-tap checklist of everyday items not yet in the pantry. */
export function StaplesChecklist({ heading = "Everyday basics", compact = false }: { heading?: string; compact?: boolean }) {
  const { pantry } = useAppState();
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const have = stockFrom(pantry.map((p) => p.name));
  const groups = STAPLE_GROUPS.map((g) => ({ ...g, ids: g.ids.filter((id) => !have.has(id)) })).filter((g) => g.ids.length > 0);
  const missing = groups.flatMap((g) => g.ids);

  const toggle = (id: string) => setTicked((t) => (t.has(id) ? new Set([...t].filter((x) => x !== id)) : new Set([...t, id])));
  function add() {
    addToPantry([...ticked].map((id) => ({ name: ingredientName(id), location: fridge(id) ? "Fridge" : "Cupboard" })));
    setTicked(new Set());
  }

  if (missing.length === 0) {
    return (
      <section className="card">
        <h2 className="font-semibold">{heading}</h2>
        <p className="mt-1 text-sm text-stone-600">✓ Your pantry has all the everyday basics.</p>
      </section>
    );
  }

  return (
    <section className="card" aria-label={heading}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold">{heading}</h2>
        <button
          className="text-sm font-semibold text-emerald-700 underline"
          onClick={() => setTicked(ticked.size === missing.length ? new Set() : new Set(missing))}
        >
          {ticked.size === missing.length ? "Untick all" : "Tick all"}
        </button>
      </div>
      {!compact && <p className="mt-1 text-sm text-stone-600">Tick what you have and add them in one go. Items already in your pantry aren&apos;t shown.</p>}
      {groups.map((g) => (
        <div key={g.name} className="mt-3">
          <h3 className="text-xs font-semibold tracking-wide text-stone-500 uppercase">{g.name}</h3>
          <div role="group" aria-label={g.name} className="mt-1.5 flex flex-wrap gap-2">
            {g.ids.map((id) => {
              const on = ticked.has(id);
              return (
                <button
                  key={id}
                  aria-pressed={on}
                  onClick={() => toggle(id)}
                  className={`btn min-h-10 px-3 text-sm ${on ? "bg-emerald-700 text-white" : "border border-stone-300 bg-white text-stone-600"}`}
                >
                  {on ? "✓ " : "+ "}
                  {ingredientName(id)}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <button className="btn-primary mt-4 w-full" disabled={ticked.size === 0} onClick={add}>
        Add {ticked.size > 0 ? `${ticked.size} item${ticked.size === 1 ? "" : "s"}` : "ticked items"} to my pantry
      </button>
    </section>
  );
}
