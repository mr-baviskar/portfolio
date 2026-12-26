import { useCallback, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  /** Optional small label rendered in the top-right corner. */
  label?: string;
  /** Stagger delay (seconds) for the scroll-reveal. */
  delay?: number;
}

/** Reference easing shared by every scroll-reveal on the site. */
const EASE = [0.25, 0.1, 0, 1] as const;

/**
 * Soft card surface with a cursor-proximity border glow. The glowing ring is a
 * masked radial gradient so only the 1px edge lights up near the pointer.
 * Cards fade up as they scroll into view (transform/opacity only, and inert
 * under prefers-reduced-motion).
 */
export function BentoCard({ children, className, label, delay = 0 }: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });
  const reduce = useReducedMotion();

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  }, []);

  const onLeave = useCallback(() => setPos((p) => ({ ...p, active: false })), []);

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, y: reduce ? 0 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: EASE }}
      className={cn("surface group relative overflow-hidden p-5 md:p-6", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[var(--radius)] transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          padding: 1,
          background: `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, hsl(var(--glow-color) / 0.8), transparent 60%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {label ? (
        <span className="mono-label absolute right-4 top-4 text-muted-foreground/70">{label}</span>
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
