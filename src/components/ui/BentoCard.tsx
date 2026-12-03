import { useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BentoCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Bento card with a cursor-proximity border glow.
 * Border ring is drawn via a masked gradient so only the 1.5px edge shows;
 * a radial gradient follows the pointer to light up the nearest edge.
 */
export function BentoCard({ children, className }: BentoCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  }, []);

  const onLeave = useCallback(() => setPos((p) => ({ ...p, active: false })), []);

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={cn("group relative rounded-xl p-5", className)}
      style={{
        border: "1.5px solid var(--gradient-card-border)",
        backgroundColor: "var(--gradient-card-bg)",
      }}
    >
      {/* proximity glow ring */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-xl transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          padding: 1.5,
          background: `radial-gradient(180px circle at ${pos.x}px ${pos.y}px, hsl(var(--glow-color) / 0.9), transparent 60%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
