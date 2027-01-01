import type { Metadata, Viewport } from "next";

export const basePath = process.env.BASE_PATH ?? "";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0d5861" },
    { media: "(prefers-color-scheme: dark)", color: "#12181d" },
  ],
};

export const baseMeta: Metadata = {
  manifest: `${basePath}/manifest.webmanifest`,
  icons: { icon: `${basePath}/icon.svg` },
  referrer: "no-referrer",
  formatDetection: { telephone: false },
};
