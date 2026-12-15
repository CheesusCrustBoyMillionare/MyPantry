import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { EQUIPMENT } from "@/lib/equipment";
import { INGREDIENTS, isIngredientId, resolveIngredient } from "@/lib/ingredients";
import { checkBotId } from "botid/server";
import { ScanRequestSchema, ScanResultSchema, type ScanResult } from "@/lib/scan";

export const maxDuration = 60;

const MODEL = "claude-opus-5-5";

const SYSTEM = `You identify food and kitchen equipment in photos for a home cooking app. A photo is either of the kitchen itself (cupboards, pantry shelves, fridges, freezers, worktops) or of a shop's till receipt.

Kitchen photos: list every distinct food or drink item you can see that someone could cook or eat. Read labels where they are legible. One entry per kind of item, not per unit: six eggs is one entry with quantity "6". Set location to where the item is: "Fridge" if it is inside a fridge, "Freezer" if it is in a freezer or is frozen, otherwise "Cupboard" (shelves, worktops, fruit bowls).

Receipt photos: list each food or drink line that was bought. Expand shop abbreviations into everyday names ("CHOP TOMS 400G" is "Chopped tomatoes", "SEMI SKMD MLK 2PT" is "Semi-skimmed milk"). Leave out anything that is not food or drink (bags, cleaning products, toiletries), and leave out discounts, prices, totals and payment lines. Put repeated lines or a multiplier ("2 x") into the quantity, with the pack size where printed ("2 x 400g"). Set location to where the item is usually kept at home: chilled foods such as milk, cheese, yoghurt, raw meat and fish in "Fridge"; frozen foods in "Freezer"; everything else in "Cupboard". Mark confidence "low" for a line you cannot read or decode with confidence. A receipt shows no equipment, so return an empty equipment list.

For each item, pick the matching id from the known ingredient list below when one fits, choosing the most specific one that is right (spaghetti rather than pasta, olive oil rather than cooking oil, and the general id only when the exact kind cannot be told); the app uses these ids to work out which dishes can be made. Do not match across flavour or form: stock cubes are not chicken, and tomato ketchup is not tinned tomatoes. Use null when nothing fits; unmatched items are still useful to list.

Only list what is visible. Mark confidence "low" when you are inferring from a partly hidden or blurry item rather than leaving it out. Items are added to the person's pantry straight away, so anything you are not sure about must be "low": those are shown to the person to confirm instead. Leave anything that is not food out of the food list (cleaning products, crockery, appliances). If the photos show no food at all, return an empty food list.

Separately, for kitchen photos, list the kitchen equipment you can see, using only ids from the known equipment list below: appliances such as a microwave, kettle or air fryer, and cookware such as saucepans, frying pans or baking trays. One entry per kind. Only list equipment that is actually visible: a cupboard of food usually shows none, so an empty list is normal. Mark confidence "low" when it is partly hidden or could be something else (a toaster oven could be an oven).

Known ingredients (id: name):
${INGREDIENTS.map((i) => `${i.id}: ${i.name}`).join("\n")}

Known equipment (id: name):
${EQUIPMENT.map((e) => `${e.id}: ${e.name}`).join("\n")}`;

const ASK = {
  any: "List the food items and kitchen equipment in these photos. Some may be till receipts.",
  kitchen: "List the food items and kitchen equipment in these photos of my kitchen.",
  receipt: "These are photos of a till receipt. List the food and drink I bought.",
} as const;

const fail = (status: number, error: string) => Response.json({ error }, { status });

const RANK = { high: 0, medium: 1, low: 2 } as const;

/** One entry per kind of equipment, keeping the most confident sighting. */
function mostConfidentEach(seen: ScanResult["equipment"]): ScanResult["equipment"] {
  const best = new Map<string, ScanResult["equipment"][number]>();
  for (const e of seen) {
    const kept = best.get(e.id);
    if (!kept || RANK[e.confidence] < RANK[kept.confidence]) best.set(e.id, e);
  }
  return [...best.values()];
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return fail(503, "Photo scanning is not set up yet: the server has no ANTHROPIC_API_KEY. You can still add items by hand.");
  }

  // An invisible check that the request comes from the app in a real browser, so scans
  // (which cost money) can't be scripted. The page is set up for it in instrumentation-client.ts.
  const { isBot } = await checkBotId();
  if (isBot) return fail(403, "Scanning only works from the MyPantry app in a browser. Reload the page and try again.");

  const body = ScanRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "Send between one and four JPEG, PNG or WebP photos.");

  try {
    const client = new Anthropic();
    const message = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      // If the model declines a photo, the API retries on a fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      output_config: { effort: "medium", format: betaZodOutputFormat(ScanResultSchema) },
      messages: [
        {
          role: "user",
          content: [
            ...body.data.images.map((image) => ({
              type: "image" as const,
              source: { type: "base64" as const, media_type: image.mediaType, data: image.data },
            })),
            { type: "text" as const, text: ASK[body.data.kind] },
          ],
        },
      ],
    });

    if (message.stop_reason === "refusal" || !message.parsed_output) {
      return fail(422, "Those photos could not be read. Try again with a clearer, closer shot.");
    }

    // Trust the model's id only if it is a real one; otherwise fall back to matching the name.
    const result: ScanResult = {
      items: message.parsed_output.items.map((item) => ({
        ...item,
        ingredientId:
          item.ingredientId && isIngredientId(item.ingredientId) ? item.ingredientId : resolveIngredient(item.name),
      })),
      equipment: mostConfidentEach(message.parsed_output.equipment),
    };
    return Response.json(result);
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
      console.error("Scan failed: the Anthropic API key was rejected.", error.message);
      return fail(503, "Photo scanning is misconfigured on the server. You can still add items by hand.");
    }
    if (error instanceof Anthropic.RateLimitError) return fail(429, "Scanning is busy right now. Wait a moment and try again.");
    if (error instanceof Anthropic.BadRequestError) {
      console.error("Scan failed: request rejected.", error.message);
      return fail(400, "Those photos could not be processed. Try a different photo.");
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Scan failed.", error.status, error.message);
      return fail(502, "The scan did not finish. Try again in a moment.");
    }
    throw error;
  }
}
