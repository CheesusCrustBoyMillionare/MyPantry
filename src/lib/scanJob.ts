"use client";

import { useSyncExternalStore } from "react";
import { showToast } from "@/components/Toaster";
import type { BarcodeItem } from "./barcode";
import type { Photo } from "./photo";
import { SAMPLE_EQUIPMENT, SAMPLE_KITCHEN } from "./sample";
import type { ScanKind, ScanRequest, ScanResult } from "./scan";
import { addFromScan, getAppState, type NewPantryItem, type ScanAdded } from "./store";

/**
 * The latest scan, kept outside any page so a scan started from the camera button on one
 * page carries on, and shows its result, on the Scan page.
 */

export interface ScanOutcome {
  /** What was looked at, for the heading: "photo", "receipt", "barcode" or "sample". */
  source: "photo" | "receipt" | "barcode" | "sample";
  /** Pantry items added (or updated) straight away. */
  added: ScanAdded[];
  /** Items the scan was unsure about: shown to add with one tap rather than added. */
  unsure: NewPantryItem[];
  /** Equipment spotted that is not in the list yet and was not added. */
  kit: string[];
  /** Equipment added straight away, because the person already keeps an equipment list. */
  kitAdded: string[];
  /** The product as labelled, for a barcode. */
  product?: string;
  /** True once the whole scan has been undone; everything found is then offered to add again. */
  undone?: boolean;
  undo: () => void;
}

interface Job {
  /** What is happening, while a scan runs. */
  busy: string;
  error: string;
  outcome: ScanOutcome | null;
}

const IDLE: Job = { busy: "", error: "", outcome: null };
let job: Job = IDLE;
const listeners = new Set<() => void>();
const set = (patch: Partial<Job>) => {
  job = { ...job, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useScanJob = (): Job => useSyncExternalStore(subscribe, () => job, () => IDLE);

/** Forget the last result, to start another scan. */
export const clearScan = () => set(IDLE);

/** Update the shown result, such as after taking one item back out. */
export const updateOutcome = (patch: Partial<ScanOutcome>) => job.outcome && set({ outcome: { ...job.outcome, ...patch } });

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function finish(source: ScanOutcome["source"], sure: NewPantryItem[], unsure: NewPantryItem[], spotted: string[], product?: string) {
  const owned = getAppState().equipment;
  const newKit = spotted.filter((id) => !owned?.includes(id));
  // Equipment narrows down the dishes once there is a list, so a first list is only offered.
  const kitAdded = owned ? newKit : [];
  const { added, undo } = addFromScan(sure, kitAdded);
  const outcome: ScanOutcome = { source, added, unsure, kit: owned ? [] : newKit, kitAdded, product, undo };
  set({ busy: "", error: "", outcome });
  if (added.length > 0 || kitAdded.length > 0) {
    const what = added.length > 0 ? plural(added.length, "item") : plural(kitAdded.length, "piece") + " of equipment";
    showToast(`Added ${what} to your ${added.length > 0 ? "pantry" : "kitchen"}`, undoScan);
  }
}

/** Take everything the last scan added back out. */
export function undoScan() {
  const outcome = job.outcome;
  if (!outcome || outcome.undone) return;
  outcome.undo();
  const back = outcome.added.map(({ name, quantity, location }) => ({ name, quantity, location }));
  set({ outcome: { ...outcome, undone: true, added: [], unsure: [...back, ...outcome.unsure], kit: [...outcome.kitAdded, ...outcome.kit], kitAdded: [] } });
}

async function post<T>(url: string, body: unknown): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
    if (!response.ok || !data) return { ok: false, error: data?.error ?? "That did not work. Try again in a moment." };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "Could not reach the server. Check your connection and try again." };
  }
}

/** Send photos of the kitchen or a till receipt to be read, and add what is found. */
export async function scanPhotos(photos: Photo[], kind: ScanKind = "any") {
  if (job.busy || photos.length === 0) return;
  set({ busy: kind === "receipt" ? "Reading your receipt…" : "Looking at your photos…", error: "", outcome: null });
  const images = photos.map(({ mediaType, data }) => ({ mediaType, data }));
  const result = await post<ScanResult>("/api/scan", { images, kind } satisfies ScanRequest);
  if (!result.ok) return set({ busy: "", error: result.error });
  const { items, equipment } = result.data;
  const toItem = (i: ScanResult["items"][number]): NewPantryItem => ({ name: i.name, quantity: i.quantity ?? "", location: i.location });
  finish(
    kind === "receipt" ? "receipt" : "photo",
    items.filter((i) => i.confidence !== "low").map(toItem),
    items.filter((i) => i.confidence === "low").map(toItem),
    (equipment ?? []).filter((e) => e.confidence !== "low").map((e) => e.id),
  );
}

/** Look up a packet's barcode and add the product. */
export async function scanBarcode(code: string) {
  if (job.busy) return;
  set({ busy: "Looking up the barcode…", error: "", outcome: null });
  const result = await post<BarcodeItem>("/api/barcode", { code });
  if (!result.ok) return set({ busy: "", error: result.error });
  const { name, quantity, location, product } = result.data;
  finish("barcode", [{ name, quantity, location }], [], [], product);
}

/** Made-up results, for trying the app without a camera or the API. */
export function scanSample() {
  const toItem = ({ name, quantity, location }: NewPantryItem) => ({ name, quantity, location });
  finish(
    "sample",
    SAMPLE_KITCHEN.filter((i) => !i.unsure).map(toItem),
    SAMPLE_KITCHEN.filter((i) => i.unsure).map(toItem),
    SAMPLE_EQUIPMENT,
  );
}

/** Show an error from outside a scan, such as a photo that could not be opened. */
export const scanError = (error: string) => set({ error });
