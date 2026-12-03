import { cn } from "@/lib/utils";

/** Monospace technology chip. */
export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border border-border bg-muted/60 px-2 py-[3px] font-mono text-[11px] leading-none text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
