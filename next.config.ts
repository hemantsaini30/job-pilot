import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  images: {
    qualities: [75, 90],
  },
  partialPrefetching: true,
  // pdf-parse loads its worker and native canvas from disk, and Stagehand its browser extension,
  // which bundling breaks
  serverExternalPackages: [
    "pdf-parse",
    "@napi-rs/canvas",
    "@browserbasehq/stagehand",
  ],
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
