import { useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Peak tilt in either direction (degrees). */
  max?: number;
  /** Scale the card lifts to while hovered. */
  scale?: number;
}

/**
 * Pointer-driven 3D tilt wrapper. The child is rotated toward the cursor on
 * hover and eases back flat on leave — transform only, so it never reflows the
 * grid it sits in. Disabled under prefers-reduced-motion (the CSS guard in
 * index.css neutralises the transforms) and effectively inert on touch, where
 * there is no sustained hover to track.
 */
export function TiltCard({ children, className, max = 7, scale = 1.02 }: TiltCardProps) {
  const reduce = useReducedMotion();
  const innerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", `${(0.5 - py) * max * 2}deg`);
    el.style.setProperty("--ry", `${(px - 0.5) * max * 2}deg`);
  };

  const handleLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      className={cn("h-full w-full", className)}
      style={{ perspective: "900px" }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div
        ref={innerRef}
        className="tilt-inner h-full w-full"
        style={{ "--tilt-scale": scale } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}
