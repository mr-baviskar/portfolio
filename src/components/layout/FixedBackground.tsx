/** Fixed page background: base fill + fine 40px grid at 6% opacity. */
export function FixedBackground() {
  return (
    <div aria-hidden className="fixed inset-0 z-0">
      <div className="absolute inset-0 bg-background" />
      <svg className="absolute inset-0 h-full w-full text-foreground opacity-[0.06]">
        <defs>
          <pattern id="grid-uniform" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-uniform)" />
      </svg>
    </div>
  );
}
