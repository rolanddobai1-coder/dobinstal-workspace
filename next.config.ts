import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* This app is an authenticated internal tool — every page is per-user and
   * dynamic, so Cache Components (which requires Suspense boundaries around
   * all dynamic data access) has no upside here and just adds friction. */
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
