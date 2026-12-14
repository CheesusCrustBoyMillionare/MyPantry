"use client";

import { useState } from "react";
import { directionsUrl, formatDistance, hoursToday, type Store } from "@/lib/stores";

type Status = { state: "idle" } | { state: "locating" } | { state: "loading" } | { state: "error"; message: string } | { state: "done"; stores: Store[]; near: string | null };

/** Finds the closest supermarkets with their Google rating, opening hours and kind of shop. */
export function NearbyStores() {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [typing, setTyping] = useState(false);
  const [place, setPlace] = useState("");
  const [openHours, setOpenHours] = useState<string | null>(null);

  async function search(body: { lat: number; lng: number } | { near: string }) {
    setStatus({ state: "loading" });
    try {
      const response = await fetch("/api/stores", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json().catch(() => ({}))) as { stores?: Store[]; error?: string };
      if (!response.ok || !data.stores) throw new Error(data.error ?? "Could not find supermarkets. Try again in a minute.");
      setStatus({ state: "done", stores: data.stores, near: "near" in body ? body.near : null });
    } catch (error) {
      setStatus({ state: "error", message: error instanceof Error ? error.message : "Could not find supermarkets." });
    }
  }

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setTyping(true);
      return setStatus({ state: "error", message: "This browser can't share your location. Type a town or postcode instead." });
    }
    setStatus({ state: "locating" });
    navigator.geolocation.getCurrentPosition(
      (pos) => search({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {
        setTyping(true);
        setStatus({ state: "error", message: "Couldn't get your location. Allow location for this site, or type a town or postcode instead." });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }

  const busy = status.state === "locating" || status.state === "loading";

  return (
    <section className="card mt-6" aria-labelledby="stores-heading">
      <h2 id="stores-heading" className="text-lg font-semibold">Supermarkets near you</h2>
      <p className="mt-1 text-sm text-stone-600">The closest supermarkets and grocery stores, with their Google rating and today&apos;s opening hours.</p>

      <div className="mt-3 flex flex-col gap-2">
        <button className="btn-primary w-full" onClick={useMyLocation} disabled={busy}>
          {status.state === "locating" ? "Getting your location…" : status.state === "loading" ? "Finding supermarkets…" : "📍 Find supermarkets near me"}
        </button>
        {typing ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (place.trim().length >= 2) search({ near: place.trim() });
            }}
          >
            <input aria-label="Town or postcode" className="field" placeholder="Town, city or postcode" value={place} onChange={(e) => setPlace(e.target.value)} />
            <button type="submit" className="btn-quiet" disabled={busy || place.trim().length < 2}>Search</button>
          </form>
        ) : (
          <button className="self-center text-sm font-semibold text-emerald-700 underline" onClick={() => setTyping(true)}>
            Or search a town or postcode
          </button>
        )}
      </div>

      {status.state === "error" && <p role="alert" className="mt-3 text-sm text-red-700">{status.message}</p>}

      {status.state === "done" && (
        <div className="mt-4" aria-live="polite">
          {status.stores.length === 0 ? (
            <p className="text-sm text-stone-600">No supermarkets found {status.near ? `near "${status.near}"` : "within 5 km"}.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {status.stores.map((store) => {
                const today = hoursToday(store.hours);
                const showAll = openHours === store.id;
                return (
                  <li key={store.id} className="py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold">{store.name}</p>
                        <p className="text-xs text-stone-500">
                          {[store.kind, ...store.tags].join(" · ")}
                          {store.distance !== null && ` · ${formatDistance(store.distance)}`}
                        </p>
                        {store.address && <p className="text-xs text-stone-500">{store.address}</p>}
                      </div>
                      {store.rating !== null && (
                        <a href={store.mapsUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-lg bg-amber-50 px-2 py-1 text-right text-sm font-semibold text-amber-900">
                          ★ {store.rating.toFixed(1)}
                          <span className="block text-[11px] font-normal text-amber-800">{store.ratingCount.toLocaleString()} reviews</span>
                          <span className="sr-only">on Google Maps (opens in a new tab)</span>
                        </a>
                      )}
                    </div>
                    <p className="mt-1 text-sm">
                      {store.openNow !== null && (
                        <span className={`font-semibold ${store.openNow ? "text-emerald-700" : "text-red-700"}`}>{store.openNow ? "Open now" : "Closed now"}</span>
                      )}
                      {today && <span className="text-stone-700">{store.openNow !== null && " · "}Today {today}</span>}
                      {!today && store.openNow === null && <span className="text-stone-500">Opening hours not listed</span>}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 text-sm">
                      <a href={directionsUrl(store)} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline">
                        Directions
                      </a>
                      {store.hours.length > 0 && (
                        <button className="font-semibold text-stone-600 underline" aria-expanded={showAll} onClick={() => setOpenHours(showAll ? null : store.id)}>
                          {showAll ? "Hide hours" : "All hours"}
                        </button>
                      )}
                    </div>
                    {showAll && (
                      <ul className="mt-2 space-y-0.5 rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-700">
                        {store.hours.map((line) => <li key={line}>{line}</li>)}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-2 text-[11px] text-stone-500">Ratings, hours and places from Google Maps.</p>
        </div>
      )}
    </section>
  );
}
