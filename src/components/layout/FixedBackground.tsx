/** Fixed console backdrop: a faint engineering grid plus a brand halo. */
export function FixedBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="console-grid absolute inset-0 opacity-60" />
      <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_-10%,hsl(var(--brand)/0.12),transparent_70%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent" />
    </div>
  );
}
