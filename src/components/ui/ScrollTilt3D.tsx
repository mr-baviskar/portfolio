import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ScrollTilt3DProps {
  children: ReactNode;
  className?: string;
  /** Peak backward tilt (degrees) before the card "stands up" flat. */
  tilt?: number;
  /** Optional sideways swing (degrees) for an unmistakably 3D feel. */
  swing?: number;
}

/**
 * 3D scroll animation.
 *
 * The card starts tilted back in perspective — rotateX and a slight rotateY —
 * and "stands up" flat as it scrolls into view. It is driven by an
 * IntersectionObserver (the same mechanism the rest of the site uses for its
 * reveals), so it fires reliably on every screen size and is not affected by
 * the desktop `html { zoom }` scaling. Animates transform + opacity only, and
 * falls back to a plain, static block under prefers-reduced-motion.
 */
export function ScrollTilt3D({ children, className, tilt = 24, swing = 0 }: ScrollTilt3DProps) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("h-full w-full", className)} style={{ perspective: 800 }}>
      <motion.div
        className="h-full w-full"
        style={{ transformOrigin: "center bottom", transformStyle: "preserve-3d" }}
        initial={reduce ? false : { opacity: 0, rotateX: tilt, rotateY: swing, y: 48, scale: 0.92 }}
        whileInView={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
