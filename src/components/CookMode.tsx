"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Dish } from "@/lib/dishes";
import { ingredientName } from "@/lib/ingredients";
import { splitSteps } from "@/lib/steps";
import { CookedButton } from "./CookedButton";
import { IngredientList } from "./IngredientList";
import { ServingsPicker } from "./ServingsPicker";
import { VideoLink } from "./VideoLink";

interface WakeLockSentinelLike {
  release(): Promise<void>;
}
type WakeLockLike = { request(type: "screen"): Promise<WakeLockSentinelLike> };

/** Keep the screen on while cooking, where the browser allows it. */
function useWakeLock() {
  useEffect(() => {
    const wakeLock = (navigator as Navigator & { wakeLock?: WakeLockLike }).wakeLock;
    if (!wakeLock) return;
    let lock: WakeLockSentinelLike | null = null;
    let stopped = false;
    const acquire = () => {
      if (document.visibilityState !== "visible") return;
      wakeLock
        .request("screen")
        .then((l) => (stopped ? void l.release() : (lock = l)))
        .catch(() => {});
    };
    acquire();
    // The browser drops the lock when the tab is hidden; take it again on return.
    document.addEventListener("visibilitychange", acquire);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", acquire);
      void lock?.release();
    };
  }, []);
}

/** Opens cook mode for a dish. */
export function CookModeButton({
  dish,
  className = "btn-quiet min-h-9 px-3 text-xs",
  label = "Cook mode",
}: {
  dish: Dish;
  className?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={className} onClick={() => setOpen(true)}>
        <span aria-hidden>👩‍🍳</span> {label}
      </button>
      {open && <CookMode dish={dish} onClose={() => setOpen(false)} />}
    </>
  );
}

/**
 * Full-screen cooking: what you need first, then one step at a time in big text, with the
 * screen kept awake. On a wide screen the ingredients and video link stay beside the steps.
 */
export function CookMode({ dish, onClose }: { dish: Dish; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const steps = splitSteps(dish.method);
  // Page 0 is the ingredients; then one page per step.
  const [at, setAt] = useState(0);
  const last = steps.length;
  useWakeLock();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const go = (to: number) => setAt(Math.max(0, Math.min(last, to)));

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget && (e.target as HTMLElement).tagName !== "BUTTON") return;
        if (e.key === "ArrowRight") go(at + 1);
        if (e.key === "ArrowLeft") go(at - 1);
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-stone-900"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center gap-3 border-b border-stone-200 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
          <span aria-hidden className="text-3xl">{dish.emoji}</span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate text-lg font-bold">{dish.name}</h2>
            <p className="text-sm text-stone-500" aria-live="polite">
              {at === 0 ? "What you need" : `Step ${at} of ${steps.length}`}
            </p>
          </div>
          <button aria-label="Close cook mode" className="btn h-11 w-11 bg-stone-100 px-0 text-xl" onClick={() => ref.current?.close()}>
            ✕
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6">
            {at === 0 ? (
              <div className="mx-auto w-full max-w-xl space-y-5">
                <ServingsPicker large />
                <IngredientList dish={dish} large />
                {dish.optional && dish.optional.length > 0 && (
                  <p className="text-base text-stone-600">Nice to add: {dish.optional.map(ingredientName).join(", ")}</p>
                )}
                <div className="md:hidden">
                  <VideoLink dish={dish} />
                </div>
              </div>
            ) : (
              <div className="mx-auto my-auto w-full max-w-2xl">
                <p className="text-3xl leading-snug font-medium sm:text-4xl">{steps[at - 1]}</p>
                {at === last && (
                  <div className="mt-8 max-w-sm space-y-3">
                    <p className="text-lg text-stone-600">That&apos;s it. Enjoy!</p>
                    <CookedButton dish={dish} big onCooked={() => ref.current?.close()} />
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Beside the steps on a wide screen: ingredients and the video, always in view. */}
          <aside className="hidden w-80 shrink-0 space-y-4 overflow-y-auto border-l border-stone-200 bg-stone-50 p-5 md:block" aria-label="Ingredients and video">
            <VideoLink dish={dish} />
            <h3 className="font-semibold">You need</h3>
            <IngredientList dish={dish} />
          </aside>
        </div>

        <nav aria-label="Steps" className="flex gap-3 border-t border-stone-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button className="btn-quiet min-h-14 flex-1 text-lg" disabled={at === 0} onClick={() => go(at - 1)}>
            ← Back
          </button>
          {at < last ? (
            <button className="btn-primary min-h-14 flex-[2] text-lg" onClick={() => go(at + 1)}>
              {at === 0 ? "Start cooking →" : "Next step →"}
            </button>
          ) : (
            <button className="btn-primary min-h-14 flex-[2] text-lg" onClick={() => ref.current?.close()}>
              Done
            </button>
          )}
        </nav>
      </div>
    </dialog>
  );
}
