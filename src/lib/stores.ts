import { z } from "zod";

/** Where to look: the phone's location, or a town or postcode typed in. */
export const StoresRequestSchema = z.union([
  z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }),
  z.object({ near: z.string().trim().min(2).max(100) }),
]);
export type StoresRequest = z.infer<typeof StoresRequestSchema>;

export interface Store {
  id: string;
  name: string;
  address: string;
  /** What kind of shop, as Google describes it ("Supermarket", "Grocery store"). */
  kind: string;
  /** Other kinds that tell shops apart ("Discount store", "Asian grocery"). */
  tags: string[];
  rating: number | null;
  ratingCount: number;
  openNow: boolean | null;
  /** Monday first, as Google gives them: "Monday: 7:00 AM – 10:00 PM". */
  hours: string[];
  /** Metres from the person, when their location is known. */
  distance: number | null;
  mapsUrl: string;
  lat: number;
  lng: number;
}

/** The fields of a place that Google's Places API (New) returns for our field mask. */
export const PLACE_FIELDS = [
  "id",
  "displayName",
  "formattedAddress",
  "shortFormattedAddress",
  "location",
  "rating",
  "userRatingCount",
  "currentOpeningHours",
  "regularOpeningHours",
  "types",
  "primaryType",
  "primaryTypeDisplayName",
  "googleMapsUri",
  "businessStatus",
] as const;

export interface GooglePlace {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  rating?: number;
  userRatingCount?: number;
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  regularOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  types?: string[];
  primaryType?: string;
  primaryTypeDisplayName?: { text?: string };
  googleMapsUri?: string;
  businessStatus?: string;
}

// Google place types that say something useful about what kind of shop it is.
const TYPE_LABELS: Record<string, string> = {
  supermarket: "Supermarket",
  grocery_store: "Grocery store",
  convenience_store: "Convenience store",
  discount_store: "Discount store",
  discount_supermarket: "Discount supermarket",
  warehouse_store: "Warehouse club",
  wholesaler: "Wholesaler",
  hypermarket: "Hypermarket",
  department_store: "Department store",
  asian_grocery_store: "Asian grocery",
  health_food_store: "Health food",
  organic_food_store: "Organic",
  butcher_shop: "Butcher",
  market: "Market",
  farmers_market: "Farmers' market",
  liquor_store: "Off-licence",
  bakery: "Bakery",
  gas_station: "At a petrol station",
  pharmacy: "Pharmacy",
};

/** Straight-line distance in metres between two points. */
export function distanceBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return Math.round(2 * 6371000 * Math.asin(Math.sqrt(h)));
}

/** Turn Google's places into stores, nearest first, leaving out closed-down ones. */
export function toStores(places: GooglePlace[], from: { lat: number; lng: number } | null): Store[] {
  const stores = places
    .filter((p) => p.id && p.displayName?.text && p.businessStatus !== "CLOSED_PERMANENTLY")
    .map((p): Store => {
      const lat = p.location?.latitude ?? 0;
      const lng = p.location?.longitude ?? 0;
      const kind = p.primaryTypeDisplayName?.text ?? TYPE_LABELS[p.primaryType ?? ""] ?? "Shop";
      const tags = [...new Set((p.types ?? []).map((t) => TYPE_LABELS[t]).filter((t): t is string => !!t && t !== kind))];
      const hours = p.currentOpeningHours ?? p.regularOpeningHours;
      return {
        id: p.id!,
        name: p.displayName!.text!,
        address: p.shortFormattedAddress ?? p.formattedAddress ?? "",
        kind,
        tags,
        rating: typeof p.rating === "number" ? p.rating : null,
        ratingCount: p.userRatingCount ?? 0,
        openNow: typeof hours?.openNow === "boolean" ? hours.openNow : null,
        hours: hours?.weekdayDescriptions ?? [],
        distance: from && p.location ? distanceBetween(from, { lat, lng }) : null,
        mapsUrl: p.googleMapsUri ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.displayName!.text!)}&query_place_id=${p.id}`,
        lat,
        lng,
      };
    });
  return from ? stores.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0)) : stores;
}

/** Today's opening hours without the day name: "7:00 AM – 10:00 PM". */
export function hoursToday(hours: string[], today: Date = new Date()): string | null {
  const line = hours[(today.getDay() + 6) % 7]; // Google lists Monday first.
  return line ? line.replace(/^[^:]+:\s*/, "") : null;
}

/** "350 m", "1.2 km". */
export function formatDistance(metres: number): string {
  return metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(metres < 10000 ? 1 : 0)} km`;
}

/** Google Maps directions to a store. */
export const directionsUrl = (store: Pick<Store, "lat" | "lng" | "id">) =>
  `https://www.google.com/maps/dir/?api=1&destination=${store.lat},${store.lng}&destination_place_id=${store.id}`;

const PLACES = "https://places.googleapis.com/v1/places";
/** How far to look around the phone's location, in metres. */
export const SEARCH_RADIUS = 5000;
const MAX_RESULTS = 10;

/** What to send to Google's Places API (New) for a search. */
export function placesRequest(where: StoresRequest): { url: string; body: object } {
  if ("lat" in where) {
    return {
      url: `${PLACES}:searchNearby`,
      body: {
        includedTypes: ["supermarket", "grocery_store"],
        maxResultCount: MAX_RESULTS,
        rankPreference: "DISTANCE",
        locationRestriction: { circle: { center: { latitude: where.lat, longitude: where.lng }, radius: SEARCH_RADIUS } },
        languageCode: "en",
      },
    };
  }
  return {
    url: `${PLACES}:searchText`,
    body: { textQuery: `supermarkets and grocery stores near ${where.near}`, maxResultCount: MAX_RESULTS, languageCode: "en" },
  };
}

export class PlacesError extends Error {}

/** Look up stores with Google's Places API (New). Throws PlacesError when Google can't be used. */
export async function findStores(where: StoresRequest, apiKey: string, fetchImpl: typeof fetch = fetch): Promise<Store[]> {
  const { url, body } = placesRequest(where);
  const response = await fetchImpl(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": PLACE_FIELDS.map((f) => `places.${f}`).join(","),
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) throw new PlacesError(`Places API ${response.status}: ${(await response.text()).slice(0, 500)}`);
  const data = (await response.json()) as { places?: GooglePlace[] };
  return toStores(data.places ?? [], "lat" in where ? { lat: where.lat, lng: where.lng } : null);
}
