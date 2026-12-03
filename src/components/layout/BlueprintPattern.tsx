/**
 * Decorative "engineering paper" texture behind the home content:
 * dot grid, 45° hatch and a fine grid, all vertically masked with markers.
 */
export function BlueprintPattern() {
  const mask = "linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)";

  const Marker = ({ kind, className }: { kind: "plus" | "circle"; className?: string }) => (
    <svg
      className={className}
      width="11"
      height="11"
      viewBox="0 0 11 11"
      aria-hidden
      style={{ color: "hsl(var(--foreground) / 0.22)" }}
    >
      {kind === "plus" ? (
        <path d="M5.5 0v11M0 5.5h11" stroke="currentColor" strokeWidth="1" />
      ) : (
        <circle cx="5.5" cy="5.5" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
      )}
    </svg>
  );

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <div
        className="bp-dots absolute inset-x-0 top-0 h-[28%] text-foreground/10"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
      <div
        className="bp-hatch absolute inset-x-0 top-[24%] h-[30%] text-foreground/[0.07]"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
      <div
        className="bp-grid absolute inset-x-0 bottom-0 h-[34%] text-foreground/[0.06]"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
      <Marker kind="plus" className="absolute left-6 top-[18%]" />
      <Marker kind="circle" className="absolute right-10 top-[42%]" />
      <Marker kind="plus" className="absolute right-1/4 bottom-[14%]" />
    </div>
  );
}
