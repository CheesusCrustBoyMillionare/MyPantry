"use client";

import { useState } from "react";
import { DISHES } from "@/lib/dishes";
import { CORE_EQUIPMENT, cookableDishes, EQUIPMENT, searchEquipment } from "@/lib/equipment";
import { setEquipment, useAppState } from "@/lib/store";

/** Lets the person say which kitchen equipment they have; dishes that need something else are skipped. */
export function EquipmentPicker() {
  const { equipment } = useAppState();
  const [search, setSearch] = useState("");
  const have = equipment ?? CORE_EQUIPMENT;
  const blocked = DISHES.length - cookableDishes(equipment).length;
  const query = search.trim();
  // With no search, show what recipes depend on plus anything else already owned.
  const shown = query ? searchEquipment(query) : EQUIPMENT.filter((e) => e.core || have.includes(e.id));

  function toggle(id: string) {
    const next = have.includes(id) ? have.filter((e) => e !== id) : [...have, id];
    setEquipment(EQUIPMENT.map((e) => e.id).filter((e) => next.includes(e)));
  }

  return (
    <section className="card mt-6" aria-labelledby="equipment-heading">
      <h2 id="equipment-heading" className="text-lg font-semibold">Kitchen equipment</h2>
      <p className="mt-1 text-sm text-stone-600">
        {equipment === null
          ? "Tap anything you don't have. Until you do, the app assumes you have the ones below."
          : blocked === 0
            ? "You can make every dish with this kitchen."
            : `${blocked} dish${blocked === 1 ? " needs" : "es need"} something you don't have, so ${blocked === 1 ? "it is" : "they are"} left out of suggestions.`}
      </p>

      <div className="relative mt-3">
        <input
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          aria-label="Search kitchen equipment"
          placeholder="Search equipment, e.g. air fryer"
          className="field pr-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <button aria-label="Clear equipment search" className="absolute top-1/2 right-1 h-9 w-9 -translate-y-1/2 rounded-full text-stone-500 hover:bg-stone-100" onClick={() => setSearch("")}>
            ✕
          </button>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="mt-3 text-sm text-stone-600">Nothing called &ldquo;{query}&rdquo; in the list yet.</p>
      ) : (
        <div role="group" aria-label="Equipment you have" className="mt-3 flex flex-wrap gap-2">
          {shown.map((e) => {
            const on = have.includes(e.id);
            return (
              <button
                key={e.id}
                aria-pressed={on}
                onClick={() => toggle(e.id)}
                className={`btn min-h-10 px-3 text-sm ${on ? "bg-emerald-700 text-white" : "border border-stone-300 bg-white text-stone-600"}`}
              >
                {on ? "✓ " : "+ "}
                {e.name}
              </button>
            );
          })}
        </div>
      )}
      {!query && <p className="mt-3 text-xs text-stone-500">Search to add more, like a slow cooker or wok. Only the hob, oven, grill, microwave, toaster and blender change which dishes you can make.</p>}
    </section>
  );
}
