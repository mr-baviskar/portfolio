import { useEffect, useRef } from "react";

/**
 * Desktop-only cursor enhancement: a soft brand glow and a small ring that
 * trail the pointer. The native cursor is intentionally left visible so the
 * experience stays usable; both layers are decorative and pointer-events-none.
 * Skipped entirely on touch devices and when reduced motion is requested.
 */
export function CustomCursor() {
  const glow = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const g = glow.current;
    const r = ring.current;
    if (!g || !r) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let gx = mx;
    let gy = my;
    let rx = mx;
    let ry = my;
    let shown = false;
    let hovering = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (!shown) {
        g.style.opacity = "1";
        r.style.opacity = "1";
        shown = true;
      }
      const target = e.target as HTMLElement | null;
      hovering = Boolean(
        target?.closest("a, button, [role='button'], input, textarea, select, label, [data-cursor-hover]"),
      );
    };

    const onLeave = () => {
      g.style.opacity = "0";
      r.style.opacity = "0";
      shown = false;
    };

    const tick = () => {
      gx += (mx - gx) * 0.1;
      gy += (my - gy) * 0.1;
      rx += (mx - rx) * 0.22;
      ry += (my - ry) * 0.22;
      g.style.transform = `translate3d(${gx}px, ${gy}px, 0) translate(-50%, -50%)`;
      r.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) scale(${hovering ? 1.7 : 1})`;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] h-40 w-40 rounded-full opacity-0 transition-opacity duration-500"
        style={{
          background: "radial-gradient(circle, hsl(var(--glow-color) / 0.16), transparent 70%)",
        }}
      />
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] h-6 w-6 rounded-full border border-brand/60 opacity-0 transition-opacity duration-500"
      />
    </>
  );
}
