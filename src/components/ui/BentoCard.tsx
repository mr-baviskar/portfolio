import { useCallback, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BentoCardProps {
  children: ReactNode;
  className?: string;
  /** Optional telemetry label rendered in the top-left corner. */
  label?: string;
}

/**
 * Console panel with a cursor-proximity border glow. The glowing ring is a
 * masked radial gradient so only the 1px edge lights up near the pointer.
 */
export function BentoCard({ children, className, label }: BentoCardProps) {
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
      className={cn("group relative overflow-hidden rounded-lg border bg-card p-5", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-lg transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          padding: 1,
          background: `radial-gradient(200px circle at ${pos.x}px ${pos.y}px, hsl(var(--glow-color) / 0.85), transparent 62%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {label ? (
        <span className="mono-label absolute right-4 top-4 text-muted-foreground/70">{label}</span>
      ) : null}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
