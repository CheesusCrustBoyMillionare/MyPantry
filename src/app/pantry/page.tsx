"use client";

import Link from "next/link";
import { useState } from "react";
import { DietForm } from "@/components/DietPicker";
import { EquipmentPicker } from "@/components/EquipmentPicker";
import { PageHeader } from "@/components/PageHeader";
import { StaplesChecklist } from "@/components/StaplesChecklist";
import { INGREDIENTS, resolveIngredient } from "@/lib/ingredients";
import { addToPantry, LOCATIONS, removePantryItem, setDiet, toggleUseSoon, updatePantryItem, useAppState, type Location } from "@/lib/store";
import { needsUsingSoon } from "@/lib/useitup";

export default function PantryPage() {
  const { pantry, diet } = useAppState();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState<Location>("Cupboard");

  function add(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    addToPantry([{ name, quantity, location }]);
    setName("");
    setQuantity("");
  }

  return (
    <>
      <PageHeader title="Pantry">What you have in stock. Recipes are matched against this list.</PageHeader>

      <form onSubmit={add} className="card space-y-3">
        <div>
          <label htmlFor="item-name" className="mb-1 block text-sm font-medium">Item</label>
          <input id="item-name" className="field" list="known-ingredients" placeholder="e.g. Eggs" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          <datalist id="known-ingredients">{INGREDIENTS.map((i) => <option key={i.id} value={i.name} />)}</datalist>
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label htmlFor="item-qty" className="mb-1 block text-sm font-medium">Amount <span className="font-normal text-stone-500">(optional)</span></label>
            <input id="item-qty" className="field" placeholder="e.g. 6" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>
          <div className="flex-1">
            <label htmlFor="item-location" className="mb-1 block text-sm font-medium">Kept in</label>
            <select id="item-location" className="field" value={location} onChange={(e) => setLocation(e.target.value as Location)}>
              {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1" disabled={!name.trim()}>Add item</button>
          <Link href="/scan" className="btn-quiet">📷 Scan instead</Link>
        </div>
      </form>

      <div className="mt-6">
        <StaplesChecklist />
      </div>

      <section className="card mt-6" aria-labelledby="diet-heading">
        <h2 id="diet-heading" className="text-lg font-semibold">Diet and allergies</h2>
        <p className="mt-1 mb-3 text-sm text-stone-600">Dishes with anything you don&apos;t eat are hidden everywhere in the app.</p>
        <DietForm idPrefix="pantry" value={diet ?? { allergies: [], avoid: [] }} onChange={setDiet} />
      </section>

      <EquipmentPicker />

      {pantry.length === 0 ? (
        <p className="mt-6 text-center text-sm text-stone-600">Nothing in stock yet.</p>
      ) : (
        LOCATIONS.map((loc) => {
          const items = pantry.filter((p) => p.location === loc);
          if (items.length === 0) return null;
          return (
            <section key={loc} className="mt-6" aria-labelledby={`loc-${loc}`}>
              <h2 id={`loc-${loc}`} className="mb-2 text-sm font-semibold uppercase tracking-wide text-stone-500">{loc} · {items.length}</h2>
              <ul className="card divide-y divide-stone-100 p-0">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 px-4 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{item.name}</p>
                      {!resolveIngredient(item.name) && <p className="text-xs text-stone-500">Not used by any recipe yet</p>}
                      {needsUsingSoon(item) && <p className="text-xs font-medium text-amber-800">Use soon: dishes that use it come first</p>}
                    </div>
                    <button
                      aria-label={`${item.name} needs using soon`}
                      aria-pressed={!!item.useSoon}
                      title="Needs using soon"
                      className={`btn h-9 w-9 shrink-0 px-0 ${item.useSoon ? "bg-amber-100" : "opacity-40 grayscale"}`}
                      onClick={() => toggleUseSoon(item.id)}
                    >
                      ⏰
                    </button>
                    <input
                      aria-label={`Amount of ${item.name}`}
                      className="field min-h-9 w-24 text-sm"
                      placeholder="Amount"
                      value={item.quantity}
                      onChange={(e) => updatePantryItem(item.id, { quantity: e.target.value })}
                    />
                    <button aria-label={`Remove ${item.name}`} className="btn min-h-9 px-2 text-stone-500 hover:bg-stone-100 hover:text-red-700" onClick={() => removePantryItem(item.id)}>
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </>
  );
}
