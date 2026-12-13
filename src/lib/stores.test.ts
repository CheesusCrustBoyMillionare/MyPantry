import { describe, expect, it } from "vitest";
import { distanceBetween, findStores, formatDistance, hoursToday, PlacesError, placesRequest, StoresRequestSchema, toStores, type GooglePlace } from "./stores";

const week = ["Monday: 7:00 AM – 10:00 PM", "Tuesday: 7:00 AM – 10:00 PM", "Wednesday: 7:00 AM – 10:00 PM", "Thursday: 7:00 AM – 10:00 PM", "Friday: 7:00 AM – 11:00 PM", "Saturday: 8:00 AM – 9:00 PM", "Sunday: Closed"];
const here = { lat: 51.5, lng: -0.12 };
const place = (over: Partial<GooglePlace>): GooglePlace => ({
  id: "p1",
  displayName: { text: "Big Shop" },
  shortFormattedAddress: "1 High St",
  location: { latitude: 51.505, longitude: -0.12 },
  rating: 4.3,
  userRatingCount: 1234,
  currentOpeningHours: { openNow: true, weekdayDescriptions: week },
  types: ["supermarket", "discount_store", "food", "store"],
  primaryType: "supermarket",
  primaryTypeDisplayName: { text: "Supermarket" },
  googleMapsUri: "https://maps.google.com/?cid=1",
  businessStatus: "OPERATIONAL",
  ...over,
});

describe("toStores", () => {
  it("keeps the rating, hours and kind of shop, and works out the distance", () => {
    const [s] = toStores([place({})], here);
    expect(s).toMatchObject({ name: "Big Shop", kind: "Supermarket", tags: ["Discount store"], rating: 4.3, ratingCount: 1234, openNow: true, address: "1 High St" });
    expect(s.distance).toBeGreaterThan(540);
    expect(s.distance).toBeLessThan(580);
  });

  it("sorts nearest first, drops closed-down shops, and copes with missing details", () => {
    const stores = toStores(
      [
        place({ id: "far", location: { latitude: 51.52, longitude: -0.12 } }),
        place({ id: "gone", businessStatus: "CLOSED_PERMANENTLY" }),
        place({ id: "near", location: { latitude: 51.501, longitude: -0.12 }, rating: undefined, currentOpeningHours: undefined, primaryTypeDisplayName: undefined, primaryType: "grocery_store", types: [] }),
      ],
      here,
    );
    expect(stores.map((s) => s.id)).toEqual(["near", "far"]);
    expect(stores[0]).toMatchObject({ rating: null, openNow: null, hours: [], kind: "Grocery store" });
  });

  it("leaves distance out when the search was by town name", () => {
    expect(toStores([place({})], null)[0].distance).toBeNull();
  });
});

describe("helpers", () => {
  it("picks today's hours from Google's Monday-first list", () => {
    expect(hoursToday(week, new Date(2026, 11, 13))).toBe("Closed"); // a Sunday
    expect(hoursToday(week, new Date(2026, 11, 11))).toBe("7:00 AM – 11:00 PM"); // a Friday
    expect(hoursToday([], new Date())).toBeNull();
  });

  it("formats and measures distances", () => {
    expect(formatDistance(347)).toBe("350 m");
    expect(formatDistance(1234)).toBe("1.2 km");
    expect(formatDistance(23456)).toBe("23 km");
    expect(distanceBetween({ lat: 0, lng: 0 }, { lat: 0, lng: 1 })).toBeCloseTo(111195, -2);
  });

  it("accepts a location or a place name, and nothing else", () => {
    expect(StoresRequestSchema.safeParse({ lat: 51.5, lng: -0.1 }).success).toBe(true);
    expect(StoresRequestSchema.safeParse({ near: "Leeds" }).success).toBe(true);
    expect(StoresRequestSchema.safeParse({ lat: 200, lng: 0 }).success).toBe(false);
    expect(StoresRequestSchema.safeParse({ near: "x" }).success).toBe(false);
    expect(StoresRequestSchema.safeParse({}).success).toBe(false);
  });
});

describe("findStores", () => {
  it("asks Google for nearby supermarkets with the key and only the fields it uses", async () => {
    let sent: { url: string; init: RequestInit } | null = null;
    const fakeFetch = (async (url: string, init: RequestInit) => {
      sent = { url, init };
      return new Response(JSON.stringify({ places: [place({})] }), { status: 200 });
    }) as unknown as typeof fetch;
    const stores = await findStores({ lat: 51.5, lng: -0.12 }, "test-key", fakeFetch);
    expect(stores).toHaveLength(1);
    expect(sent!.url).toBe("https://places.googleapis.com/v1/places:searchNearby");
    const headers = sent!.init.headers as Record<string, string>;
    expect(headers["X-Goog-Api-Key"]).toBe("test-key");
    expect(headers["X-Goog-FieldMask"]).toContain("places.rating");
    expect(headers["X-Goog-FieldMask"]).toContain("places.currentOpeningHours");
    const body = JSON.parse(sent!.init.body as string);
    expect(body).toMatchObject({ includedTypes: ["supermarket", "grocery_store"], rankPreference: "DISTANCE" });
    expect(body.locationRestriction.circle).toEqual({ center: { latitude: 51.5, longitude: -0.12 }, radius: 5000 });
  });

  it("searches by text for a town or postcode", () => {
    expect(placesRequest({ near: "SW1A 1AA" })).toMatchObject({ url: "https://places.googleapis.com/v1/places:searchText", body: { textQuery: "supermarkets and grocery stores near SW1A 1AA" } });
  });

  it("throws a PlacesError when Google refuses", async () => {
    const refused = (async () => new Response("API key not valid", { status: 400 })) as unknown as typeof fetch;
    await expect(findStores({ near: "Leeds" }, "bad", refused)).rejects.toBeInstanceOf(PlacesError);
  });
});
