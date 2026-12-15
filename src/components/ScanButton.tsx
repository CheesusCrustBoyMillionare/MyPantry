"use client";

import { usePathname, useRouter } from "next/navigation";
import { toPhoto } from "@/lib/photo";
import { MAX_SCAN_IMAGES } from "@/lib/scan";
import { scanError, scanPhotos, useScanJob } from "@/lib/scanJob";

/**
 * A camera button on every page: take a photo of a cupboard, the fridge or a receipt and it is
 * scanned straight away, with no need to say what it is first. The result shows on the Scan page.
 */
export function ScanButton() {
  const pathname = usePathname();
  const router = useRouter();
  const { busy } = useScanJob();
  if (pathname === "/scan" || pathname.startsWith("/setup")) return null;

  async function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []).slice(0, MAX_SCAN_IMAGES);
    event.target.value = "";
    if (files.length === 0) return;
    router.push("/scan");
    try {
      void scanPhotos(await Promise.all(files.map(toPhoto)), "any");
    } catch {
      scanError("That file could not be opened as a photo. Try a JPEG or PNG.");
    }
  }

  return (
    <label
      className={`fixed right-4 bottom-24 z-10 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-emerald-700 text-2xl text-white shadow-lg focus-within:ring-4 focus-within:ring-emerald-300 ${busy ? "opacity-60" : ""}`}
      title="Scan with the camera"
    >
      <span aria-hidden>📷</span>
      <input
        type="file"
        accept="image/*"
        capture="environment"
        multiple
        className="sr-only"
        aria-label="Scan with the camera: a cupboard, the fridge or a receipt"
        disabled={!!busy}
        onChange={pick}
      />
    </label>
  );
}
