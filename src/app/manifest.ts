import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MyPantry",
    short_name: "MyPantry",
    description: "Scan your kitchen, see what you can cook, and shop for the dishes you like.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f4",
    theme_color: "#047857",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
