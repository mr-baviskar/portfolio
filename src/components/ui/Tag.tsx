import { cn } from "@/lib/utils";

/** Soft rounded technology chip. */
export function Tag({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs leading-none text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}
