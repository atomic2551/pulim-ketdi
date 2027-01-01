import type { NextConfig } from "next";

// GitHub Pages: BASE_PATH=/repo-nomi (masalan /pulim-ketdi). Lokal: bo'sh.
const basePath = process.env.BASE_PATH ?? "";

const config: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default config;
