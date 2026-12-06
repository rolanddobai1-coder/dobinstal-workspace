"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      // A cache-first service worker actively fights `next dev`'s hot
      // reload: it keeps serving whatever JS/CSS it first cached, so a
      // device that already has it installed never sees new code. Make
      // sure dev sessions never install one, and drop any that is already
      // registered from an earlier visit.
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => reg.unregister());
      });
      caches?.keys?.().then((keys) => keys.forEach((k) => caches.delete(k)));
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline/PWA support is a progressive enhancement; ignore failures.
    });
  }, []);

  return null;
}
