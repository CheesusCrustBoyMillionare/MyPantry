"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { DietForm } from "@/components/DietPicker";
import { DishCard } from "@/components/DishCard";
import { SwipeToRate } from "@/components/SwipeToRate";
import { type Diet, dietDishes } from "@/lib/diet";
import { DISHES } from "@/lib/dishes";
import { cookableDishes } from "@/lib/equipment";
import { ingredientCategory, ingredientName } from "@/lib/ingredients";
import { stockFrom, whatCanIMake } from "@/lib/planner";
import { SAMPLE_EQUIPMENT, SAMPLE_SCANS } from "@/lib/sample";
import { addEquipment, addToPantry, finishSetup, LOCATIONS, setDiet, setPreference, startDiscovery, useAppState } from "@/lib/store";

const STEPS = ["kitchen", "diet", "dishes", "tonight"] as const;
type Step = (typeof STEPS)[number];
const TITLES: Record<Step, string> = {
  kitchen: "What's in your kitchen?",
  diet: "Anything you don't eat?",
  dishes: "Rate 10 dishes",
  tonight: "What you can cook tonight",
};

/** Everyday items most kitchens have, to tick instead of typing. */
const STAPLES = ["egg", "milk", "butter", "cheese", "bread", "pasta", "rice", "flour", "oil", "onion", "garlic", "potato", "canned-tomatoes", "chicken", "stock", "soy-sauce"];

export default function SetupPage() {
  return (
    <Suspense>
      <Setup />
    </Suspense>
  );
}

/** The step lives in the address (?step=diet), so coming back from a scan lands on the right one. */
function Setup() {
  const router = useRouter();
  const asked = useSearchParams().get("step") as Step | null;
  const step: Step = asked && STEPS.includes(asked) ? asked : "kitchen";
  const go = (next: Step) => router.replace(`/setup?step=${next}`);
  const at = STEPS.indexOf(step);

  return (
    <>
      <header className="mb-5">
        <p className="text-sm font-medium text-emerald-700">Step {at + 1} of {STEPS.length}</p>
        <div className="mt-1 flex gap-1.5" aria-hidden>
          {STEPS.map((s, i) => (
            <span key={s} className={`h-1.5 flex-1 rounded-full ${i <= at ? "bg-emerald-600" : "bg-stone-200"}`} />
          ))}
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight">{TITLES[step]}</h1>
      </header>
      {step === "kitchen" && <KitchenStep onNext={() => go("diet")} />}
      {step === "diet" && <DietStep onBack={() => go("kitchen")} onNext={() => go("dishes")} />}
      {step === "dishes" && <DishesStep onBack={() => go("diet")} onNext={() => go("tonight")} />}
      {step === "tonight" && <TonightStep onBack={() => go("dishes")} />}
    </>
  );
}

function Footer({ onBack, next }: { onBack?: () => void; next: React.ReactNode }) {
  return (
    <div className="mt-5 flex gap-2">
      {onBack && (
        <button className="btn-quiet" onClick={onBack}>
          Back
        </button>
      )}
      <div className="flex flex-1 [&>*]:flex-1">{next}</div>
    </div>
  );
}

function KitchenStep({ onNext }: { onNext: () => void }) {
  const { pantry } = useAppState();
  const [ticked, setTicked] = useState<ReadonlySet<string>>(new Set());
  const have = stockFrom(pantry.map((p) => p.name));
  const staples = STAPLES.filter((id) => !have.has(id));

  function addTicked() {
    addToPantry(
      [...ticked].map((id) => {
        const cat = ingredientCategory(id);
        return { name: ingredientName(id), location: cat === "Dairy & eggs" || cat === "Meat & fish" ? "Fridge" : "Cupboard" };
      }),
    );
    setTicked(new Set());
  }
  function useSample() {
    for (const location of LOCATIONS) {
      addToPantry(SAMPLE_SCANS[location].map((i) => ({ name: i.name, quantity: i.quantity, location })));
      addEquipment(SAMPLE_EQUIPMENT[location]);
    }
  }

  return (
    <div className="space-y-3">
      {pantry.length > 0 && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
          ✓ {pantry.length} item{pantry.length === 1 ? "" : "s"} in your pantry. Add more, or carry on.
        </p>
      )}
      <div className="card">
        <p className="text-sm text-stone-600">Photograph a cupboard, fridge or freezer and the app lists what it sees. You check the list before anything is added.</p>
        <Link href="/scan?next=setup" className="btn-primary mt-3 w-full">
          📷 Scan my kitchen
        </Link>
      </div>

      {staples.length > 0 && (
        <div className="card">
          <h2 className="font-semibold">Or tick what you have</h2>
          <div role="group" aria-label="Everyday items you have" className="mt-3 flex flex-wrap gap-2">
            {staples.map((id) => {
              const on = ticked.has(id);
              return (
                <button
                  key={id}
                  aria-pressed={on}
                  onClick={() => setTicked((t) => (on ? new Set([...t].filter((x) => x !== id)) : new Set([...t, id])))}
                  className={`btn min-h-10 px-3 text-sm ${on ? "bg-emerald-700 text-white" : "border border-stone-300 bg-white text-stone-600"}`}
                >
                  {on ? "✓ " : "+ "}
                  {ingredientName(id)}
                </button>
              );
            })}
          </div>
          <button className="btn-quiet mt-3 w-full" disabled={ticked.size === 0} onClick={addTicked}>
            Add {ticked.size > 0 ? `${ticked.size} item${ticked.size === 1 ? "" : "s"}` : "ticked items"} to my pantry
          </button>
        </div>
      )}

      {pantry.length === 0 && (
        <button className="w-full text-center text-sm font-semibold text-emerald-700 underline" onClick={useSample}>
          🧪 Just trying it out? Fill it with a sample kitchen
        </button>
      )}

      <Footer next={<button className="btn-primary" onClick={onNext}>{pantry.length > 0 ? "Next" : "Skip for now"}</button>} />
    </div>
  );
}

function DietStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const { diet } = useAppState();
  const [draft, setDraft] = useState<Diet>(diet ?? { allergies: [], avoid: [] });
  return (
    <div>
      <div className="card">
        <p className="mb-4 text-sm text-stone-600">Dishes with any of these are hidden everywhere, so you only rate what you&apos;d eat.</p>
        <DietForm idPrefix="setup" value={draft} onChange={setDraft} />
      </div>
      <Footer
        onBack={onBack}
        next={
          <button
            className="btn-primary"
            onClick={() => {
              setDiet(draft);
              onNext();
            }}
          >
            Next
          </button>
        }
      />
    </div>
  );
}

function DishesStep({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  const { discovery, prefs } = useAppState();
  // Dishes passed over without a rating, so the next one shows.
  const [skipped, setSkipped] = useState<ReadonlySet<string>>(new Set());
  useEffect(() => startDiscovery(), []);

  const set = (discovery?.current ?? []).map((p) => DISHES.find((d) => d.id === p.id)).filter((d) => d !== undefined);
  const done = set.filter((d) => prefs[d.id] || skipped.has(d.id)).length;
  const dish = set.find((d) => !prefs[d.id] && !skipped.has(d.id));
  const liked = DISHES.filter((d) => prefs[d.id] === "like").length;

  return (
    <div>
      <p className="mb-3 text-sm text-stone-600">
        👍 the ones you&apos;d eat, 👎 the ones you wouldn&apos;t.<span className="hidden pointer-coarse:inline"> Or swipe right and left.</span> {liked} liked so far.
      </p>
      {dish ? (
        <ul>
          <SwipeToRate key={dish.id} enabled label={dish.name} onLike={() => setPreference(dish.id, "like")} onDislike={() => setPreference(dish.id, "dislike")}>
            <div className="py-4 text-center">
              <p className="text-xs font-medium text-stone-500">{done + 1} of {set.length}</p>
              <p className="mt-2 text-6xl" aria-hidden>{dish.emoji}</p>
              <h2 className="mt-2 text-xl font-semibold">{dish.name}</h2>
              <p className="text-sm text-stone-500">{dish.cuisine} · {dish.kind} · {dish.minutes} min</p>
              <p className="mt-2 text-sm text-stone-700">{dish.method}</p>
              <div className="mt-4 flex gap-2">
                <button aria-label={`Dislike ${dish.name}`} className="btn flex-1 border border-stone-300 bg-white text-lg" onClick={() => setPreference(dish.id, "dislike")}>
                  👎
                </button>
                <button className="btn flex-1 border border-stone-300 bg-white text-stone-600" onClick={() => setSkipped((s) => new Set([...s, dish.id]))}>
                  Don&apos;t know
                </button>
                <button aria-label={`Like ${dish.name}`} className="btn flex-1 bg-emerald-700 text-lg" onClick={() => setPreference(dish.id, "like")}>
                  👍
                </button>
              </div>
            </div>
          </SwipeToRate>
        </ul>
      ) : (
        <div className="card text-center">
          <p className="text-3xl" aria-hidden>🎉</p>
          <p className="mt-1 font-semibold">All {set.length} done</p>
          <p className="mt-1 text-sm text-stone-600">Rate more any time on the Dishes tab; the more you rate, the better the picks.</p>
        </div>
      )}
      <Footer onBack={onBack} next={<button className={dish ? "btn-quiet" : "btn-primary"} onClick={onNext}>{dish ? "Skip the rest" : "See tonight's options"}</button>} />
    </div>
  );
}

function TonightStep({ onBack }: { onBack: () => void }) {
  const { pantry, prefs, equipment, diet } = useAppState();
  const options = whatCanIMake(stockFrom(pantry.map((p) => p.name)), prefs, cookableDishes(equipment, dietDishes(diet)));
  const ready = options.filter((o) => o.missing.length === 0).slice(0, 3);
  const close = options.filter((o) => o.missing.length === 1).slice(0, 3);
  const shown = ready.length > 0 ? ready : close;

  return (
    <div>
      <p className="mb-3 text-sm text-stone-600">
        {ready.length > 0
          ? "You can make these with what you have right now."
          : pantry.length === 0
            ? "Your pantry is empty, so here are dishes to shop for. Add what you have on the Pantry tab to see what you can make."
            : "Nothing is quite ready yet. These are one item away; add the missing item to your shopping list."}
      </p>
      <ul className="space-y-3">
        {shown.map((o) => (
          <DishCard key={o.dish.id} option={o} />
        ))}
      </ul>
      <Footer
        onBack={onBack}
        next={
          <Link href="/" className="btn-primary" onClick={finishSetup}>
            Done: go to my kitchen
          </Link>
        }
      />
    </div>
  );
}
