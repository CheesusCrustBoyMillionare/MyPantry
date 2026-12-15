"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, useSyncExternalStore } from "react";
import { PageHeader } from "@/components/PageHeader";
import { cleanBarcode } from "@/lib/barcode";
import { equipmentName } from "@/lib/equipment";
import { canReadBarcodes, readBarcode, toPhoto, type Photo } from "@/lib/photo";
import { MAX_SCAN_IMAGES } from "@/lib/scan";
import {
  clearScan,
  scanBarcode,
  scanError,
  scanPhotos,
  scanSample,
  undoScan,
  updateOutcome,
  useScanJob,
  type ScanOutcome,
} from "@/lib/scanJob";
import { addEquipment, addFromScan, undoScanItem, useAppState } from "@/lib/store";

type Mode = "photo" | "receipt" | "barcode";

const MODES: Array<{ id: Mode; label: string; icon: string }> = [
  { id: "photo", label: "Kitchen", icon: "📷" },
  { id: "receipt", label: "Receipt", icon: "🧾" },
  { id: "barcode", label: "Barcode", icon: "🔢" },
];

const noSubscribe = () => () => {};

export default function ScanPage() {
  const [mode, setMode] = useState<Mode>("photo");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const { busy, error, outcome } = useScanJob();

  function again() {
    clearScan();
    setPhotos([]);
  }

  return (
    <>
      <PageHeader title="Scan">
        Photograph your kitchen or a till receipt, or scan a packet&apos;s barcode. What&apos;s found goes straight into your pantry, and you can undo it.
      </PageHeader>

      {!outcome && (
        <div className="card space-y-4">
          <div role="tablist" aria-label="What to scan" className="grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-1">
            {MODES.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mode === m.id}
                className={`min-h-11 rounded-lg text-sm font-semibold ${mode === m.id ? "bg-white text-emerald-800 shadow-sm" : "text-stone-600"}`}
                onClick={() => {
                  setMode(m.id);
                  scanError("");
                }}
              >
                <span aria-hidden>{m.icon}</span> {m.label}
              </button>
            ))}
          </div>

          {mode === "barcode" ? (
            <BarcodeForm busy={!!busy} />
          ) : (
            <PhotoForm mode={mode} photos={photos} setPhotos={setPhotos} busy={busy} />
          )}

          {busy && (
            <p role="status" className="text-center text-sm font-semibold text-emerald-800">
              {busy}
            </p>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        </div>
      )}

      {outcome && <Outcome outcome={outcome} onAgain={again} />}

      <Suspense>
        <ContinueSetup show={!!outcome} />
      </Suspense>
    </>
  );
}

function PhotoForm({
  mode,
  photos,
  setPhotos,
  busy,
}: {
  mode: "photo" | "receipt";
  photos: Photo[];
  setPhotos: React.Dispatch<React.SetStateAction<Photo[]>>;
  busy: string;
}) {
  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    scanError("");
    try {
      const added = await Promise.all(files.map(toPhoto));
      setPhotos((current) => [...current, ...added].slice(0, MAX_SCAN_IMAGES));
    } catch {
      scanError("That file could not be opened as a photo. Try a JPEG or PNG.");
    }
  }

  const receipt = mode === "receipt";
  return (
    <>
      <p className="text-sm text-stone-600">
        {receipt
          ? "Lay the receipt flat in good light. For a long one, take a photo of each part."
          : "Photograph a cupboard, shelf, fridge or freezer. The app works out where each thing is kept."}
      </p>

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {photos.map((photo, index) => (
            <li key={index} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
              <img src={photo.preview} alt={`Photo ${index + 1}`} className="aspect-square w-full rounded-xl object-cover" />
              <button
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-1 right-1 h-8 w-8 rounded-full bg-black/70 text-white"
                onClick={() => setPhotos((p) => p.filter((_, i) => i !== index))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos.length < MAX_SCAN_IMAGES && (
        <label className="btn-quiet w-full cursor-pointer">
          {receipt ? "🧾" : "📷"} {photos.length === 0 ? (receipt ? "Photograph the receipt" : "Take or choose a photo") : "Add another photo"}
          <input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={pick} />
        </label>
      )}

      {photos.length > 0 && (
        <button className="btn-primary w-full" onClick={() => scanPhotos(photos, mode === "receipt" ? "receipt" : "kitchen")} disabled={!!busy}>
          {busy ? "Working…" : receipt ? "Add what I bought" : `Add the food in ${photos.length === 1 ? "this photo" : `${photos.length} photos`}`}
        </button>
      )}

      {!receipt && photos.length === 0 && (
        <button className="btn-quiet w-full" onClick={scanSample} disabled={!!busy}>
          🧪 Try a sample kitchen (no photo needed)
        </button>
      )}
    </>
  );
}

function BarcodeForm({ busy }: { busy: boolean }) {
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  // Only some browsers can read a barcode from a photo; the rest type the numbers.
  const camera = useSyncExternalStore(noSubscribe, canReadBarcodes, () => false);

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    scanError("");
    setNote("");
    const read = await readBarcode(file);
    if (read && cleanBarcode(read)) {
      setCode(read);
      void scanBarcode(cleanBarcode(read)!);
    } else {
      setNote("No barcode found in that photo. Try closer and straight on, or type the numbers under the bars.");
    }
  }

  function lookUp(event: React.FormEvent) {
    event.preventDefault();
    const clean = cleanBarcode(code);
    if (!clean) {
      setNote("A barcode is the 8 to 14 digits printed under the bars.");
      return;
    }
    setNote("");
    void scanBarcode(clean);
  }

  return (
    <>
      <p className="text-sm text-stone-600">For one packet: the app looks the barcode up in Open Food Facts, a free food database, and adds the product.</p>
      {camera && (
        <label className="btn-quiet w-full cursor-pointer">
          📷 Photograph the barcode
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={pick} />
        </label>
      )}
      <form onSubmit={lookUp} className="flex gap-2">
        <label htmlFor="barcode" className="sr-only">Barcode number</label>
        <input
          id="barcode"
          className="field flex-1"
          inputMode="numeric"
          autoComplete="off"
          placeholder={camera ? "Or type the numbers" : "Barcode numbers"}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button className="btn-primary" disabled={busy}>Look up</button>
      </form>
      {note && <p className="text-sm text-amber-800">{note}</p>}
    </>
  );
}

const SOURCE: Record<ScanOutcome["source"], string> = {
  photo: "those photos",
  receipt: "that receipt",
  barcode: "that barcode",
  sample: "the sample kitchen",
};

function Outcome({ outcome, onAgain }: { outcome: ScanOutcome; onAgain: () => void }) {
  const { equipment } = useAppState();
  const { added, unsure, kit, kitAdded, undone } = outcome;
  const nothing = added.length === 0 && unsure.length === 0 && kit.length === 0 && kitAdded.length === 0;

  function addOne(index: number) {
    const item = unsure[index];
    const result = addFromScan([item]);
    updateOutcome({ unsure: unsure.filter((_, i) => i !== index), added: [...added, ...result.added.filter((a) => !added.some((b) => b.id === a.id))] });
  }

  return (
    <section className="space-y-5" aria-label="What the scan found">
      {nothing ? (
        <div className="card">
          <h2 className="mb-1 text-lg font-semibold">Nothing found</h2>
          <p className="text-sm text-stone-600">
            Nothing recognisable in {SOURCE[outcome.source]}. Try a closer, brighter shot with labels facing the camera.
          </p>
        </div>
      ) : (
        <>
          {(added.length > 0 || undone) && (
            <div>
              <h2 className="mb-1 text-lg font-semibold">
                {undone && added.length === 0 ? "Scan undone" : `Added ${added.length} item${added.length === 1 ? "" : "s"} to your pantry`}
              </h2>
              {outcome.product && <p className="mb-2 text-sm text-stone-600">Found: {outcome.product}</p>}
              {added.length > 0 && (
                <ul className="card divide-y divide-stone-100 p-0">
                  {added.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 px-4 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-stone-500">
                          {[item.quantity, item.location, item.before && "already had some"].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                      <button
                        className="min-h-11 shrink-0 px-2 text-sm font-semibold text-stone-600 underline"
                        aria-label={`Take ${item.name} back out`}
                        onClick={() => {
                          undoScanItem(item);
                          updateOutcome({ added: added.filter((a) => a.id !== item.id) });
                        }}
                      >
                        Take out
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {added.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  {!undone && (
                    <button className="font-semibold text-emerald-700 underline" onClick={undoScan}>
                      Undo the whole scan
                    </button>
                  )}
                  <Link href="/pantry" className="font-semibold text-emerald-700 underline">
                    Fix names or amounts in Pantry
                  </Link>
                </div>
              )}
            </div>
          )}

          {unsure.length > 0 && (
            <div>
              <h2 className="mb-1 text-lg font-semibold">{undone ? "Add any of these back" : "Not sure about these"}</h2>
              {!undone && <p className="mb-2 text-sm text-stone-600">The scan couldn&apos;t tell for certain, so these weren&apos;t added. Tap to add the right ones.</p>}
              <ul className="card divide-y divide-stone-100 p-0">
                {unsure.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex items-center gap-3 px-4 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-stone-500">{[item.quantity, item.location].filter(Boolean).join(" · ")}</p>
                    </div>
                    <button className="btn-quiet min-h-9 shrink-0 px-3 text-sm" aria-label={`Add ${item.name}`} onClick={() => addOne(index)}>
                      + Add
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {kitAdded.length > 0 && (
            <p className="text-sm text-stone-600">Added to your kitchen equipment: {kitAdded.map(equipmentName).join(", ")}.</p>
          )}

          {kit.length > 0 && (
            <div className="card">
              <h2 className="mb-1 font-semibold">Kitchen equipment spotted</h2>
              <p className="text-sm text-stone-600">{kit.map(equipmentName).join(", ")}.</p>
              {equipment === null && (
                <p className="mt-2 text-sm text-stone-600">
                  Adding these starts your equipment list. After that, dishes needing equipment that isn&apos;t on it are left out, so check the list on the Pantry page.
                </p>
              )}
              <button
                className="btn-quiet mt-3 w-full"
                onClick={() => {
                  addEquipment(kit);
                  updateOutcome({ kit: [], kitAdded: [...kitAdded, ...kit] });
                }}
              >
                {equipment === null ? "Start my equipment list with these" : "Add to my equipment"}
              </button>
            </div>
          )}
        </>
      )}

      <button className="btn-quiet w-full" onClick={onAgain}>
        📷 Scan something else
      </button>
    </section>
  );
}

/** Opened from the guided setup: offer the way back once something has been scanned. */
function ContinueSetup({ show }: { show: boolean }) {
  const fromSetup = useSearchParams().get("next") === "setup";
  if (!fromSetup) return null;
  return (
    <Link href={show ? "/setup?step=diet" : "/setup?step=kitchen"} className={`${show ? "btn-primary" : "btn-quiet"} mt-5 w-full`}>
      {show ? "Continue setup" : "Back to setup"}
    </Link>
  );
}
