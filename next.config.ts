import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Card images on the public site. No `search` here: their addresses end in a version query
    // string, and new URL(…) would refuse it. Keep in sync with ScryfallImageUrl in src/core/site-schema.ts.
    remotePatterns: [{ protocol: "https", hostname: "cards.scryfall.io" }],
    // Scryfall refuses the image optimizer's requests when they come from a local Node server, so
    // `pnpm dev` loads the images directly. Vercel's own image service isn't affected.
    unoptimized: process.env.NODE_ENV === "development",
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
