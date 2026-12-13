"use client";

import { ALL_EQUIPMENT, cookableDishes, EQUIPMENT } from "@/lib/equipment";
import { DISHES } from "@/lib/dishes";
import { setEquipment, useAppState } from "@/lib/store";

/** Lets the person say which kitchen equipment they have; dishes that need something else are skipped. */
export function EquipmentPicker() {
  const { equipment } = useAppState();
  const have = equipment ?? ALL_EQUIPMENT;
  const blocked = DISHES.length - cookableDishes(equipment).length;

  function toggle(id: string) {
    const next = have.includes(id) ? have.filter((e) => e !== id) : [...have, id];
    setEquipment(ALL_EQUIPMENT.filter((e) => next.includes(e)));
  }

  return (
    <section className="card mt-6" aria-labelledby="equipment-heading">
      <h2 id="equipment-heading" className="text-lg font-semibold">Kitchen equipment</h2>
      <p className="mt-1 text-sm text-stone-600">
        {equipment === null
          ? "Tap anything you don't have. Until you do, the app assumes you have all of these."
          : blocked === 0
            ? "You can make every dish with this kitchen."
            : `${blocked} dish${blocked === 1 ? " needs" : "es need"} something you don't have, so ${blocked === 1 ? "it is" : "they are"} left out of suggestions.`}
      </p>
      <div role="group" aria-label="Equipment you have" className="mt-3 flex flex-wrap gap-2">
        {EQUIPMENT.map((e) => {
          const on = have.includes(e.id);
          return (
            <button
              key={e.id}
              aria-pressed={on}
              onClick={() => toggle(e.id)}
              className={`btn min-h-10 px-3 text-sm ${on ? "bg-emerald-700 text-white" : "border border-stone-300 bg-white text-stone-500 line-through"}`}
            >
              {on ? "✓ " : ""}
              {e.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
