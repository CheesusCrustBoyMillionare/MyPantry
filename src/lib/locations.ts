/** Where pantry items are kept. Plain module so server code (the scan route) can use it too. */
export const LOCATIONS = ["Cupboard", "Fridge", "Freezer"] as const;
export type Location = (typeof LOCATIONS)[number];
