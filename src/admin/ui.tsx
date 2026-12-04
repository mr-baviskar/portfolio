import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mono-label mb-1.5 block text-muted-foreground">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

const inputBase =
  "w-full rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand disabled:opacity-50";

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputBase, className)} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputBase, "min-h-[80px] resize-y", className)} />;
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputBase, "appearance-none pr-8", className)} />;
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2"
    >
      <span
        className={cn(
          "relative h-5 w-9 rounded-full border transition-colors",
          checked ? "border-brand bg-brand/25" : "border-border bg-secondary",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-3.5 w-3.5 rounded-full transition-all",
            checked ? "left-[18px] bg-brand" : "left-0.5 bg-muted-foreground",
          )}
        />
      </span>
      <span className="font-mono text-xs text-muted-foreground">{label}</span>
    </button>
  );
}

type Variant = "primary" | "ghost" | "danger";

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  const styles: Record<Variant, string> = {
    primary: "bg-brand text-[hsl(var(--brand-foreground))] hover:opacity-90",
    ghost: "border border-border bg-card text-foreground hover:border-brand hover:text-brand",
    danger: "border border-destructive/40 text-destructive hover:bg-destructive/10",
  };
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors disabled:opacity-50",
        styles[variant],
        className,
      )}
    />
  );
}

export function Panel({
  title,
  actions,
  children,
  className,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("surface", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <h2 className="flex items-center gap-2 font-grotesk text-base font-bold tracking-tight text-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
          {title}
        </h2>
        {actions}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

/** Header row for an editable array item, with move/remove controls. */
export function ItemHeader({
  index,
  title,
  onUp,
  onDown,
  onRemove,
  canUp,
  canDown,
}: {
  index: number;
  title: string;
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
  canUp: boolean;
  canDown: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
      <span className="mono-label text-muted-foreground">
        {String(index + 1).padStart(2, "0")} · {title}
      </span>
      <div className="flex items-center gap-1">
        <Button variant="ghost" onClick={onUp} disabled={!canUp} aria-label="Move up" className="px-2 py-1">
          ↑
        </Button>
        <Button variant="ghost" onClick={onDown} disabled={!canDown} aria-label="Move down" className="px-2 py-1">
          ↓
        </Button>
        <Button variant="danger" onClick={onRemove} aria-label="Remove" className="px-2 py-1">
          ✕
        </Button>
      </div>
    </div>
  );
}

/** Reorder helpers for array drafts. */
export function moveItem<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const next = arr.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
