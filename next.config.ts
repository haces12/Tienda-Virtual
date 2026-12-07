import type { NextConfig } from "next";

// En GitHub Pages la tienda vive en /Tienda-Virtual; en local y en Vercel, en la raíz
const basePath = process.env.PAGES_BASE_PATH || "";

const nextConfig: NextConfig = {
  // Se publica como sitio estático (carpeta out/)
  output: "export",
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  cacheComponents: false,
  partialPrefetching: false,
  images: {
    // Un sitio estático no tiene servidor que optimice imágenes
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "cdn.dummyjson.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
