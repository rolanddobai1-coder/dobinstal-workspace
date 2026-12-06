import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* This app is an authenticated internal tool — every page is per-user and
   * dynamic, so Cache Components (which requires Suspense boundaries around
   * all dynamic data access) has no upside here and just adds friction. */
  // Default bottom-left position sits on top of the mobile bottom nav's
  // leftmost tabs and intercepts taps during `next dev`; move it out of the way.
  devIndicators: {
    position: "top-right",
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
