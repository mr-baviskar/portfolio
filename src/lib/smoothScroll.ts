import Lenis from "lenis";

/**
 * Momentum (Lenis) smooth scrolling for the public site.
 *
 * The instance lives at module scope so every scroll trigger in the app —
 * in-page nav links, the command palette, the section rail and back-to-top —
 * can drive the *same* scroller. Letting those call native `scrollIntoView`
 * while Lenis owns the wheel would make the two fight over the scroll position.
 *
 * Under `prefers-reduced-motion` nothing is created, so the OS setting wins and
 * the page keeps its plain, instant scrolling. The admin route never mounts
 * this (it lives in `PublicLayout` only).
 */
let lenis: Lenis | null = null;
let rafId = 0;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function startSmoothScroll() {
  if (lenis || typeof window === "undefined" || prefersReducedMotion()) return;

  lenis = new Lenis({
    duration: 1.05,
    // easeOutExpo — a long, soft tail that reads as "buttery" rather than snappy.
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    // Touch keeps the browser's own momentum — it is already excellent, and
    // hijacking it makes phones feel laggy.
    syncTouch: false,
  });

  const raf = (time: number) => {
    lenis?.raf(time);
    rafId = requestAnimationFrame(raf);
  };
  rafId = requestAnimationFrame(raf);
}

export function stopSmoothScroll() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = 0;
  lenis?.destroy();
  lenis = null;
}

/**
 * Scroll to a target through Lenis when it is running, otherwise fall back to a
 * native scroll (reduced motion / admin). Accepts a pixel offset, an element,
 * an element id, or the literal "top".
 */
export function smoothScrollTo(
  target: number | string | HTMLElement,
  options?: { offset?: number; immediate?: boolean },
) {
  const { offset = 0, immediate = false } = options ?? {};

  if (lenis) {
    lenis.scrollTo(target, { offset, immediate });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
    return;
  }
  const el = typeof target === "string" ? document.getElementById(target) : target;
  el?.scrollIntoView({ behavior: immediate ? "auto" : "smooth", block: "start" });
}
