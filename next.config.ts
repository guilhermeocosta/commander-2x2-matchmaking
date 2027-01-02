import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Card images on the public site. Keep in sync with ScryfallImageUrl in src/core/site-schema.ts.
    remotePatterns: [new URL("https://cards.scryfall.io/**")],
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
