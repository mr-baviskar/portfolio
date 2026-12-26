import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** How strongly the element is pulled toward the cursor (0–1). */
  strength?: number;
  /** Cap on the pull distance in pixels. */
  max?: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

/**
 * Magnetic wrapper — the element drifts toward the cursor while hovered and
 * snaps back on leave, so CTAs feel physically "grab-able". Transform only and
 * disabled under prefers-reduced-motion.
 */
export function Magnetic({ children, className, strength = 0.3, max = 9 }: MagneticProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    el.style.transform = `translate(${clamp(dx * strength, -max, max)}px, ${clamp(
      dy * strength,
      -max,
      max,
    )}px)`;
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    <span
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={cn("magnetic inline-flex", className)}
    >
      {children}
    </span>
  );
}
