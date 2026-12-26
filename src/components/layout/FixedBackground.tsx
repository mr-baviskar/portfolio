/** Soft fixed backdrop: a faint dot grid plus a gentle brand halo. */
export function FixedBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="console-grid absolute inset-0 opacity-40" />
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(60%_100%_at_50%_0%,hsl(var(--brand)/0.10),transparent_70%)]" />
    </div>
  );
}
