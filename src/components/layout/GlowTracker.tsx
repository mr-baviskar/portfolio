import { useEffect } from "react";

/**
 * One global pointer listener that feeds every `.glow-card` on the page the
 * cursor-local position (--glow-x / --glow-y) and an on/off flag. Keeping this
 * in a single listener avoids per-card handlers. Disabled on touch and when the
 * visitor prefers reduced motion.
 */
export function GlowTracker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cardFrom = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>(".glow-card") : null;

    const onMove = (e: PointerEvent) => {
      const card = cardFrom(e.target);
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
      card.style.setProperty("--glow-opacity", "1");
    };

    const onOut = (e: PointerEvent) => {
      const card = cardFrom(e.target);
      if (card) card.style.setProperty("--glow-opacity", "0");
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);

  return null;
}
