"use client";

import { useState } from "react";
import { ALLERGIES, type Diet, dietDishes, STYLES, type Style } from "@/lib/diet";
import { DISHES } from "@/lib/dishes";
import { INGREDIENTS, ingredientName, resolveIngredient } from "@/lib/ingredients";

const chip = (on: boolean) => `btn min-h-10 px-3 text-sm ${on ? "bg-emerald-700 text-white" : "border border-stone-300 bg-white text-stone-600"}`;

/** Eating style, allergies and foods never eaten. Controlled: every change goes to onChange. */
export function DietForm({ value, onChange, idPrefix }: { value: Diet; onChange: (d: Diet) => void; idPrefix: string }) {
  const [food, setFood] = useState("");
  const [notFound, setNotFound] = useState(false);
  const hidden = DISHES.length - dietDishes(value).length;

  const setStyle = (style: Style | undefined) => onChange({ ...value, style });
  const toggleAllergy = (id: string) =>
    onChange({ ...value, allergies: value.allergies.includes(id) ? value.allergies.filter((a) => a !== id) : [...value.allergies, id] });
  function addFood(event: React.FormEvent) {
    event.preventDefault();
    const id = resolveIngredient(food);
    if (!id) return setNotFound(true);
    if (!value.avoid.includes(id)) onChange({ ...value, avoid: [...value.avoid, id] });
    setFood("");
    setNotFound(false);
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold">How do you eat?</h3>
        <div role="group" aria-label="How do you eat?" className="mt-2 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!value.style} onClick={() => setStyle(undefined)} className={chip(!value.style)}>
            Everything
          </button>
          {STYLES.map((s) => (
            <button key={s.id} type="button" aria-pressed={value.style === s.id} onClick={() => setStyle(s.id)} className={chip(value.style === s.id)}>
              {s.name}
              {"hint" in s && <span className="text-xs font-normal opacity-80">({s.hint})</span>}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Allergies</h3>
        <div role="group" aria-label="Allergies" className="mt-2 flex flex-wrap gap-2">
          {ALLERGIES.map((a) => {
            const on = value.allergies.includes(a.id);
            return (
              <button key={a.id} type="button" aria-pressed={on} onClick={() => toggleAllergy(a.id)} className={chip(on)}>
                {on ? "✓ " : "+ "}
                {a.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold">Foods you never eat</h3>
        <form onSubmit={addFood} className="mt-2 flex gap-2">
          <input
            aria-label="Food you never eat"
            className="field"
            list={`${idPrefix}-foods`}
            placeholder="e.g. mushrooms"
            autoComplete="off"
            value={food}
            onChange={(e) => {
              setFood(e.target.value);
              setNotFound(false);
            }}
          />
          <datalist id={`${idPrefix}-foods`}>{INGREDIENTS.map((i) => <option key={i.id} value={i.name} />)}</datalist>
          <button type="submit" className="btn-quiet" disabled={!food.trim()}>Add</button>
        </form>
        {notFound && <p role="alert" className="mt-1 text-sm text-amber-800">No dish uses &ldquo;{food.trim()}&rdquo;, so there is nothing to hide.</p>}
        {value.avoid.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {value.avoid.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  aria-label={`Eat ${ingredientName(id)} again`}
                  onClick={() => onChange({ ...value, avoid: value.avoid.filter((a) => a !== id) })}
                  className="btn min-h-10 border border-stone-300 bg-stone-100 px-3 text-sm text-stone-700"
                >
                  {ingredientName(id)} <span aria-hidden>✕</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-sm text-stone-600" role="status">
        {hidden === 0 ? "Every dish suits you." : `${hidden} of ${DISHES.length} dishes will be hidden.`} Dishes are matched by their main ingredients, so always check labels for allergens.
      </p>
    </div>
  );
}
