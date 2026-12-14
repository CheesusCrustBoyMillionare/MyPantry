import type { Dish } from "@/lib/dishes";
import { videoSearchUrl } from "@/lib/video";

/** Opens YouTube in a new tab with videos showing how to make the dish. */
export function VideoLink({ dish }: { dish: Dish }) {
  return (
    <a
      href={videoSearchUrl(dish)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-red-700 underline-offset-2 hover:underline"
    >
      <span aria-hidden className="inline-flex h-5 w-7 items-center justify-center rounded-md bg-red-600 text-[10px] text-white">▶</span>
      Watch how to make it
      <span className="sr-only">: {dish.name} videos on YouTube (opens in a new tab)</span>
    </a>
  );
}
