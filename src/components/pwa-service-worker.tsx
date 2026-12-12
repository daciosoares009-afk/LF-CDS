"use client";

import { useEffect } from "react";

export function PwaServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator))
      return;

    let cancelled = false;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((registration) => {
        if (!cancelled) void registration.update();
      })
      .catch(() => {
        // A falha ao registrar o worker não impede o uso normal da loja.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
