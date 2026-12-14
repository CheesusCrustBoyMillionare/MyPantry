"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { equipmentName } from "@/lib/equipment";
import { MAX_SCAN_IMAGES, PASSCODE_HEADER, type ScanRequest, type ScanResult } from "@/lib/scan";
import { SAMPLE_EQUIPMENT, SAMPLE_SCANS } from "@/lib/sample";
import { addEquipment, addToPantry, LOCATIONS, useAppState, type Location } from "@/lib/store";

type Photo = ScanRequest["images"][number] & { preview: string };
type Found = { key: number; name: string; quantity: string; keep: boolean; unsure: boolean };
type Kit = { id: string; keep: boolean; unsure: boolean };

/** Where this device remembers the scan passcode once it has worked. */
const PASSCODE_KEY = "mypantry-scan-passcode";

/** Shrink a camera photo to at most 1568px on its long edge and return it as a JPEG. */
async function toPhoto(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1568 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const preview = canvas.toDataURL("image/jpeg", 0.85);
  return { mediaType: "image/jpeg", data: preview.slice(preview.indexOf(",") + 1), preview };
}

export default function ScanPage() {
  const router = useRouter();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [location, setLocation] = useState<Location>("Cupboard");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [found, setFound] = useState<Found[] | null>(null);
  const [kit, setKit] = useState<Kit[]>([]);
  const { equipment } = useAppState();
  const [passcode, setPasscode] = useState("");
  const [askPasscode, setAskPasscode] = useState(false);

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    setError("");
    try {
      const added = await Promise.all(files.map(toPhoto));
      setPhotos((current) => [...current, ...added].slice(0, MAX_SCAN_IMAGES));
      setFound(null);
    } catch {
      setError("That file could not be opened as a photo. Try a JPEG or PNG.");
    }
  }

  async function scan() {
    setBusy(true);
    setError("");
    const code = passcode.trim() || window.localStorage.getItem(PASSCODE_KEY) || "";
    try {
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json", ...(code && { [PASSCODE_HEADER]: code }) },
        body: JSON.stringify({ images: photos.map(({ mediaType, data }) => ({ mediaType, data })) } satisfies ScanRequest),
      });
      const body = (await response.json().catch(() => null)) as (ScanResult & { error?: string }) | null;
      if (response.status === 401) {
        window.localStorage.removeItem(PASSCODE_KEY);
        setAskPasscode(true);
      }
      if (!response.ok || !body?.items) {
        setError(body?.error ?? "The scan did not finish. Try again in a moment.");
        return;
      }
      if (code) window.localStorage.setItem(PASSCODE_KEY, code);
      setAskPasscode(false);
      setKit((body.equipment ?? []).map((e) => ({ id: e.id, keep: e.confidence !== "low", unsure: e.confidence === "low" })));
      setFound(
        body.items.map((item, key) => ({
          key,
          name: item.name,
          quantity: item.quantity ?? "",
          keep: item.confidence !== "low",
          unsure: item.confidence === "low",
        })),
      );
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  /** Show made-up results for the chosen place, for testing without a photo or the API. */
  function trySample() {
    setError("");
    setFound(SAMPLE_SCANS[location].map((item, key) => ({ key, ...item, keep: !item.unsure, unsure: !!item.unsure })));
    setKit(SAMPLE_EQUIPMENT[location].map((id) => ({ id, keep: true, unsure: false })));
  }

  const edit = (key: number, patch: Partial<Found>) => setFound((items) => items!.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  const keeping = found?.filter((i) => i.keep && i.name.trim()) ?? [];

  // Equipment already in the list needs no review; the rest is ticked to add it.
  const owned = equipment ?? [];
  const newKit = kit.filter((k) => !owned.includes(k.id));
  const ownedKit = kit.filter((k) => owned.includes(k.id));
  const keepingKit = newKit.filter((k) => k.keep);
  const tickKit = (id: string, keep: boolean) => setKit((list) => list.map((k) => (k.id === id ? { ...k, keep } : k)));

  const saveParts = [
    keeping.length > 0 && `${keeping.length} item${keeping.length === 1 ? "" : "s"} to ${location.toLowerCase()}`,
    keepingKit.length > 0 && `${keepingKit.length} to kitchen equipment`,
  ].filter(Boolean);

  function save() {
    if (keeping.length > 0) addToPantry(keeping.map((i) => ({ name: i.name, quantity: i.quantity, location })));
    if (keepingKit.length > 0) addEquipment(keepingKit.map((k) => k.id));
    // Opened from the guided setup: carry on with it.
    router.push(new URLSearchParams(window.location.search).get("next") === "setup" ? "/setup?step=diet" : "/pantry");
  }

  return (
    <>
      <PageHeader title="Scan">Photograph a shelf, cupboard, fridge or worktop and review the food and kitchen equipment the app finds before it is added.</PageHeader>

      <div className="card space-y-4">
        <div>
          <label htmlFor="scan-location" className="mb-1 block text-sm font-medium">What are you scanning?</label>
          <select id="scan-location" className="field" value={location} onChange={(e) => setLocation(e.target.value as Location)}>
            {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>

        {photos.length > 0 && (
          <ul className="grid grid-cols-2 gap-2">
            {photos.map((photo, index) => (
              <li key={index} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
                <img src={photo.preview} alt={`Photo ${index + 1}`} className="aspect-square w-full rounded-xl object-cover" />
                <button
                  aria-label={`Remove photo ${index + 1}`}
                  className="absolute top-1 right-1 h-8 w-8 rounded-full bg-black/70 text-white"
                  onClick={() => { setPhotos((p) => p.filter((_, i) => i !== index)); setFound(null); }}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {photos.length < MAX_SCAN_IMAGES && (
          <label className="btn-quiet w-full cursor-pointer">
            📷 {photos.length === 0 ? "Take or choose a photo" : "Add another photo"}
            <input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={pick} />
          </label>
        )}

        {!found && (
          <button className="btn-quiet w-full" onClick={trySample}>
            🧪 Try a sample {location.toLowerCase()} (no photo needed)
          </button>
        )}

        {askPasscode && photos.length > 0 && !found && (
          <div>
            <label htmlFor="scan-passcode" className="mb-1 block text-sm font-medium">Scan passcode</label>
            <input
              id="scan-passcode"
              type="password"
              autoComplete="current-password"
              className="field"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && passcode.trim() && !busy) scan(); }}
            />
            <p className="mt-1 text-xs text-stone-600">This device remembers it after the first scan that works.</p>
          </div>
        )}

        {photos.length > 0 && !found && (
          <button className="btn-primary w-full" onClick={scan} disabled={busy || (askPasscode && !passcode.trim())}>
            {busy ? "Looking at your photos…" : `Find items in ${photos.length} photo${photos.length === 1 ? "" : "s"}`}
          </button>
        )}

        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      </div>

      {found && (
        <section className="mt-6 space-y-6" aria-label="What the scan found">
          {found.length === 0 && kit.length === 0 ? (
            <div>
              <h2 className="mb-2 text-lg font-semibold">Nothing found</h2>
              <p className="card text-sm text-stone-600">Nothing recognisable in those photos. Try a closer, brighter shot with labels facing the camera.</p>
            </div>
          ) : (
            <>
              <div>
                <h2 className="mb-2 text-lg font-semibold">
                  {found.length === 0 ? "No food found" : `Found ${found.length} item${found.length === 1 ? "" : "s"}`}
                </h2>
                {found.length > 0 && (
                  <>
                    <p className="mb-2 text-sm text-stone-600">Untick anything that is wrong and fix names or amounts. Unsure items start unticked.</p>
                    <ul className="card divide-y divide-stone-100 p-0">
                      {found.map((item) => (
                        <li key={item.key} className="flex items-center gap-2 px-4 py-2">
                          <input type="checkbox" aria-label={`Add ${item.name}`} className="h-5 w-5 shrink-0 accent-emerald-700" checked={item.keep} onChange={(e) => edit(item.key, { keep: e.target.checked })} />
                          <div className="min-w-0 flex-1">
                            <input aria-label="Item name" className="field min-h-9 text-sm" value={item.name} onChange={(e) => edit(item.key, { name: e.target.value })} />
                            {item.unsure && <p className="mt-0.5 text-xs text-amber-800">Not sure about this one</p>}
                          </div>
                          <input aria-label={`Amount of ${item.name}`} className="field min-h-9 w-24 text-sm" placeholder="Amount" value={item.quantity} onChange={(e) => edit(item.key, { quantity: e.target.value })} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              {kit.length > 0 && (
                <div>
                  <h2 className="mb-2 text-lg font-semibold">Kitchen equipment spotted</h2>
                  {newKit.length > 0 && (
                    <ul className="card divide-y divide-stone-100 p-0">
                      {newKit.map((k) => (
                        <li key={k.id}>
                          <label className="flex min-h-11 cursor-pointer items-center gap-3 px-4 py-2">
                            <input type="checkbox" className="h-5 w-5 shrink-0 accent-emerald-700" checked={k.keep} onChange={(e) => tickKit(k.id, e.target.checked)} />
                            <span>
                              <span className="block">{equipmentName(k.id)}</span>
                              {k.unsure && <span className="block text-xs text-amber-800">Not sure about this one</span>}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  )}
                  {ownedKit.length > 0 && (
                    <p className="mt-2 text-sm text-stone-600">Already in your list: {ownedKit.map((k) => equipmentName(k.id)).join(", ")}.</p>
                  )}
                  {equipment === null && keepingKit.length > 0 && (
                    <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                      This starts your equipment list. After that, dishes needing equipment you haven&apos;t ticked are left out, so check the list on the Pantry page.
                    </p>
                  )}
                </div>
              )}

              <button className="btn-primary w-full" disabled={saveParts.length === 0} onClick={save}>
                {saveParts.length === 0 ? "Tick what you want to add" : `Add ${saveParts.join(" and ")}`}
              </button>
            </>
          )}
        </section>
      )}
    </>
  );
}
