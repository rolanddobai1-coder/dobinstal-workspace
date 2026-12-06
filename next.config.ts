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
  // Lets phones/tablets on the same Wi-Fi load dev assets when the dev
  // server is reached via the machine's LAN IP instead of localhost —
  // without this, Next.js rejects those requests and no client-side JS
  // (dialogs, dropdowns, any onClick) runs on those devices at all.
  allowedDevOrigins: ["192.168.100.199", "192.168.100.*"],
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
