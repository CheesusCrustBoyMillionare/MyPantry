import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { INGREDIENTS, isIngredientId, resolveIngredient } from "@/lib/ingredients";
import { checkPasscode } from "@/lib/passcode";
import { PASSCODE_HEADER, ScanRequestSchema, ScanResultSchema, type ScanResult } from "@/lib/scan";

export const maxDuration = 60;

const MODEL = "claude-opus-5-5";

const SYSTEM = `You identify food in photos of a home kitchen: cupboards, pantry shelves, fridges and freezers.

List every distinct food or drink item you can see that someone could cook or eat. Read labels where they are legible. One entry per kind of item, not per unit: six eggs is one entry with quantity "6".

For each item, pick the matching id from the known ingredient list below when one fits; the app uses these ids to work out which dishes can be made. Match generously on kind (any dried pasta shape is "pasta", any cooking oil is "oil") but not on flavour or form: stock cubes are not chicken, and tomato ketchup is not tinned tomatoes. Use null when nothing fits; unmatched items are still useful to list.

Only list what is visible. Mark confidence "low" when you are inferring from a partly hidden or blurry item rather than leaving it out, and skip anything that is not food (cleaning products, crockery, appliances). If the photos show no food at all, return an empty list.

Known ingredients (id: name):
${INGREDIENTS.map((i) => `${i.id}: ${i.name}`).join("\n")}`;

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    return fail(503, "Photo scanning is not set up yet: the server has no ANTHROPIC_API_KEY. You can still add items by hand.");
  }

  switch (checkPasscode(request.headers.get(PASSCODE_HEADER))) {
    case "not-configured":
      return fail(503, "Photo scanning is not set up yet: the server has no SCAN_PASSCODE. You can still add items by hand.");
    case "missing":
      return fail(401, "Enter the scan passcode to use photo scanning.");
    case "wrong":
      return fail(401, "That passcode is not right. Check it and try again.");
  }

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
            { type: "text" as const, text: "List the food items in these photos." },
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
