import { checkBotId } from "botid/server";
import { BarcodeRequestSchema, PRODUCT_FIELDS, productToItem, type OffProduct } from "@/lib/barcode";

const fail = (status: number, error: string) => Response.json({ error }, { status });

/**
 * Look up a packet's barcode in Open Food Facts, a free open database of food products,
 * and turn it into a pantry item. Needs no key.
 */
export async function POST(request: Request) {
  const { isBot } = await checkBotId();
  if (isBot) return fail(403, "Barcode lookups only work from the MyPantry app in a browser. Reload the page and try again.");

  const body = BarcodeRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "A barcode is 8 to 14 digits. Check the number and try again.");
  const { code } = body.data;

  let response: Response;
  try {
    response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${PRODUCT_FIELDS}`, {
      headers: { "User-Agent": "MyPantry/1.0" },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return fail(502, "The product database did not answer. Try again in a moment.");
  }

  const data = (await response.json().catch(() => null)) as { status?: number; product?: OffProduct } | null;
  if (response.status === 404 || data?.status === 0) {
    return fail(404, "That barcode is not in the product database yet. Add the item by hand on the Pantry page.");
  }
  if (!response.ok || !data?.product) return fail(502, "The product database did not answer. Try again in a moment.");

  const item = productToItem(code, data.product);
  if (!item) return fail(404, "That product has no name in the database. Add it by hand on the Pantry page.");
  return Response.json(item);
}
