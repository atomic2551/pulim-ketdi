import type { MetadataRoute } from "next";
import { ui } from "@/content/content";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const bp = process.env.BASE_PATH ?? "";
  return {
    name: ui.appName.uz,
    short_name: ui.appName.uz,
    description: ui.appDescription.uz,
    lang: "uz",
    start_url: `${bp}/`,
    scope: `${bp}/`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f4ef",
    theme_color: "#0d5861",
    icons: [
      { src: `${bp}/icon.svg`, sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: `${bp}/icon-maskable.svg`, sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
