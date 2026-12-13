import { findStores, StoresRequestSchema } from "@/lib/stores";

function fail(status: number, error: string) {
  return Response.json({ error }, { status });
}

/**
 * The nearest supermarkets and grocery stores, with Google rating, opening hours and
 * kind of shop, from Google's Places API. Send { lat, lng } or { near: "town or postcode" }.
 */
export async function POST(request: Request) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return fail(503, "Finding supermarkets is not set up yet: the server has no GOOGLE_MAPS_API_KEY.");

  const body = StoresRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "Send your location, or a town or postcode to search near.");

  try {
    return Response.json({ stores: await findStores(body.data, key) });
  } catch (error) {
    console.error("Supermarket search failed", error);
    return fail(502, "Could not reach Google to find supermarkets. Try again in a minute.");
  }
}
