import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Registers the service worker in production and surfaces an "update
 * available" prompt when a new version has been installed.
 */
export function PwaManager() {
  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    let cancelled = false;

    const promptUpdate = (reg: ServiceWorkerRegistration) => {
      toast("Update available", {
        description: "A new version of the portfolio is ready.",
        duration: Infinity,
        action: {
          label: "Reload",
          onClick: () => {
            reg.waiting?.postMessage({ type: "SKIP_WAITING" });
            window.location.reload();
          },
        },
      });
    };

    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        if (cancelled) return;
        if (reg.waiting) promptUpdate(reg);
        reg.addEventListener("updatefound", () => {
          const installing = reg.installing;
          installing?.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              promptUpdate(reg);
            }
          });
        });
      })
      .catch(() => {
        /* offline support is best-effort */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
