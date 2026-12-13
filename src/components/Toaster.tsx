"use client";

import { useSyncExternalStore } from "react";

interface Toast {
  id: number;
  message: string;
  onUndo?: () => void;
}

let current: Toast | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function hide() {
  clearTimeout(timer);
  current = null;
  emit();
}

/** Show a short message above the tab bar for 5 seconds, with an Undo button if given. */
export function showToast(message: string, onUndo?: () => void) {
  clearTimeout(timer);
  current = { id: nextId++, message, onUndo };
  timer = setTimeout(hide, 5000);
  emit();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

/** Where toasts appear; mounted once in the layout so they outlive the page that made them. */
export function Toaster() {
  const toast = useSyncExternalStore(subscribe, () => current, () => null);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-24 z-20 mx-auto max-w-md">
      {toast && (
        <div key={toast.id} className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl bg-stone-900 px-4 py-3 text-sm text-white shadow-lg">
          <span>{toast.message}</span>
          {toast.onUndo && (
            <button
              className="shrink-0 font-semibold text-emerald-300 underline"
              onClick={() => {
                toast.onUndo?.();
                hide();
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
