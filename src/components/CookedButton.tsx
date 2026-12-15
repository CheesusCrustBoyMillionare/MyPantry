"use client";

import { useEffect, useId, useRef, useState } from "react";
import { showToast } from "@/components/Toaster";
import { pantryMatches } from "@/lib/cooking";
import type { Dish } from "@/lib/dishes";
import type { Preference } from "@/lib/planner";
import { cookDish, useAppState } from "@/lib/store";

/** "I cooked this": opens a sheet to take used-up items out of the pantry and say how it was. */
export function CookedButton({ dish, onCooked, big }: { dish: Dish; onCooked?: () => void; big?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={big ? "btn-primary w-full" : "btn-quiet min-h-9 px-3 text-xs"} onClick={() => setOpen(true)}>
        <span aria-hidden>🍳</span> I cooked this
      </button>
      {open && <CookedSheet dish={dish} onClose={() => setOpen(false)} onCooked={onCooked} />}
    </>
  );
}

function CookedSheet({ dish, onClose, onCooked }: { dish: Dish; onClose: () => void; onCooked?: () => void }) {
  const { pantry, prefs } = useAppState();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Fixed when the sheet opens, so the list doesn't move while ticking.
  const [items] = useState(() => pantryMatches(dish, pantry));
  const [usedUp, setUsedUp] = useState(() => new Set(items.filter((i) => i.usedUpByDefault).map((i) => i.itemId)));
  const [restock, setRestock] = useState(true);
  const [rating, setRating] = useState<Preference | undefined>(prefs[dish.id]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const toggle = (id: string) =>
    setUsedUp((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const done = () => {
    const n = usedUp.size;
    const undo = cookDish({ dishId: dish.id, usedUp: [...usedUp], restock: restock && n > 0, rating });
    const taken = n > 0 ? ` · ${n} item${n === 1 ? "" : "s"} out of the pantry${restock ? " and onto your list" : ""}` : "";
    showToast(`🍳 Cooked ${dish.name}${taken}`, undo);
    ref.current?.close();
    onCooked?.();
  };

  const rateButton = (pref: Preference, label: string, on: string) => (
    <button
      type="button"
      aria-pressed={rating === pref}
      onClick={() => setRating((r) => (r === pref ? undefined : pref))}
      className={`btn flex-1 ${rating === pref ? `${on} text-white` : "border border-stone-300 bg-white text-stone-800"}`}
    >
      {label}
    </button>
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A tap on the dimmed backdrop lands on the dialog itself and closes it.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-0 text-stone-900 shadow-xl backdrop:bg-black/40 sm:my-auto sm:rounded-2xl"
    >
      <div className="space-y-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <h2 id={titleId} className="text-lg font-semibold">
          <span aria-hidden>{dish.emoji}</span> You cooked {dish.name}
        </h2>

        <section>
          <h3 className="font-semibold">What did you use up?</h3>
          {items.length === 0 ? (
            <p className="mt-1 text-sm text-stone-600">Nothing in this dish is in your pantry, so there is nothing to take out.</p>
          ) : (
            <>
              <p className="mt-0.5 text-sm text-stone-600">Ticked items come out of your pantry. The rest stay in.</p>
              <ul className="mt-2 divide-y divide-stone-100 rounded-xl border border-stone-200">
                {items.map((i) => (
                  <li key={`${i.itemId}-${i.ingredientId}`}>
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2">
                      <input type="checkbox" className="h-5 w-5 accent-emerald-700" checked={usedUp.has(i.itemId)} onChange={() => toggle(i.itemId)} />
                      <span className="flex-1">{i.itemName}</span>
                      {i.optional && <span className="text-xs text-stone-500">optional</span>}
                    </label>
                  </li>
                ))}
              </ul>
              {usedUp.size > 0 && (
                <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                  <input type="checkbox" className="h-5 w-5 accent-emerald-700" checked={restock} onChange={(e) => setRestock(e.target.checked)} />
                  Add what I used up to my shopping list
                </label>
              )}
            </>
          )}
        </section>

        <section>
          <h3 className="font-semibold">How was it?</h3>
          <div role="group" aria-label="How was it?" className="mt-2 flex gap-2">
            {rateButton("like", "👍 Make it again", "bg-emerald-700")}
            {rateButton("dislike", "👎 Not for me", "bg-red-700")}
          </div>
          <p className="mt-1 text-xs text-stone-500">This tunes the For you list on Dishes.</p>
        </section>

        <div className="flex gap-2">
          <button type="button" className="btn-quiet flex-1" onClick={() => ref.current?.close()}>
            Cancel
          </button>
          <button type="button" className="btn-primary flex-1" onClick={done}>
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
}
