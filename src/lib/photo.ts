import type { ScanRequest } from "./scan";

/** Browser-only helpers for turning camera photos into what the scan and barcode lookups need. */

export type Photo = ScanRequest["images"][number] & { preview: string };

/** Shrink a camera photo to at most 1568px on its long edge and return it as a JPEG. */
export async function toPhoto(file: File): Promise<Photo> {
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

interface DetectedBarcode {
  rawValue: string;
}
interface BarcodeDetectorLike {
  detect(image: ImageBitmapSource): Promise<DetectedBarcode[]>;
}
type BarcodeDetectorClass = new (options: { formats: string[] }) => BarcodeDetectorLike;

const detectorClass = () =>
  typeof window === "undefined" ? undefined : (window as unknown as { BarcodeDetector?: BarcodeDetectorClass }).BarcodeDetector;

/** True when this browser can read barcodes from a photo (Chrome on Android can; Safari can't). */
export const canReadBarcodes = () => !!detectorClass();

/** Read the barcode in a photo: its digits, or null if none was found or the browser can't. */
export async function readBarcode(file: File): Promise<string | null> {
  const Detector = detectorClass();
  if (!Detector) return null;
  try {
    const bitmap = await createImageBitmap(file);
    const found = await new Detector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] }).detect(bitmap);
    bitmap.close();
    return found[0]?.rawValue ?? null;
  } catch {
    return null;
  }
}
