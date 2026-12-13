import type { Dish } from "./dishes";

/**
 * A YouTube search for how to make the dish. A search, not one fixed video, so the
 * link keeps working when videos are taken down and always offers a few to choose from.
 */
export const videoSearchUrl = (dish: Pick<Dish, "name">) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`how to make ${dish.name} recipe`)}`;
