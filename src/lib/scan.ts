import { z } from "zod";
import { EQUIPMENT } from "./equipment";
import { LOCATIONS } from "./locations";

/** Shapes shared by the scan page and the /api/scan route. */

export const MAX_SCAN_IMAGES = 4;

export const ScanRequestSchema = z.object({
  images: z
    .array(
      z.object({
        mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]),
        /** Base64 without the data: prefix. ~7M characters is about 5 MB. */
        data: z.string().min(1).max(7_000_000),
      }),
    )
    .min(1)
    .max(MAX_SCAN_IMAGES),
  /** A hint for what the photos show; with "any" the model works it out. */
  kind: z.enum(["any", "kitchen", "receipt"]).default("any"),
});
export type ScanRequest = z.input<typeof ScanRequestSchema>;
export type ScanKind = z.infer<typeof ScanRequestSchema>["kind"];

export const ScanResultSchema = z.object({
  items: z.array(
    z.object({
      name: z.string().describe("Short everyday name of the food item, e.g. 'Eggs' or 'Greek yoghurt'."),
      ingredientId: z
        .string()
        .nullable()
        .describe("The id from the known ingredient list that this item is, or null if none fits."),
      quantity: z.string().nullable().describe("Rough amount if visible, e.g. '6', 'half a bottle', '2 tins'. Null if unclear."),
      location: z
        .enum(LOCATIONS)
        .describe("Where it belongs: where it was seen in the photo, or for a receipt where it is usually kept."),
      confidence: z.enum(["high", "medium", "low"]),
    }),
  ),
  equipment: z
    .array(
      z.object({
        id: z.enum(EQUIPMENT.map((e) => e.id) as [string, ...string[]]).describe("The id from the known equipment list."),
        confidence: z.enum(["high", "medium", "low"]),
      }),
    )
    .describe("Kitchen equipment visible in the photos, one entry per kind."),
});
export type ScanResult = z.infer<typeof ScanResultSchema>;
export type ScannedItem = ScanResult["items"][number];
export type ScannedEquipment = ScanResult["equipment"][number];
