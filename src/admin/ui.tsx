import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { AlertTriangle, ArrowDown, ArrowUp, ChevronDown, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ==========================================================================
   Admin UI kit — a small set of primitives shared by every editor. Kept
   dependency-free (Tailwind + the portfolio's design tokens only) so the
   dashboard stays visually consistent with the public site in both themes.
   ========================================================================== */

/** Label + control + optional hint or validation error. */
export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  /** When set, replaces the hint with an error and tints the label. */
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className={cn("mono-label mb-2 block", error ? "text-destructive" : "text-muted-foreground")}>
        {label}
      </span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs leading-relaxed text-destructive" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs leading-relaxed text-muted-foreground/80">{hint}</span>
      ) : null}
    </label>
  );
}

const inputBase =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground/60 hover:border-foreground/25 focus:border-foreground/40 focus:ring-4 focus:ring-foreground/[0.06] disabled:cursor-not-allowed disabled:opacity-50";

export function TextInput({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputBase, className)} />;
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cn(inputBase, "min-h-[88px] resize-y leading-relaxed", className)} />;
}

/**
 * Chip-style tag field. A plain controlled input can't hold a trailing comma —
 * it re-splits and re-joins the value on every keystroke, so the separator is
 * swallowed before the next tag can be typed. This keeps a local buffer and
 * commits a tag on comma, Enter or blur, rendering each as a removable chip.
 */
export function TagInput({
  value,
  onChange,
  placeholder,
  id,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  id?: string;
}) {
  const [buffer, setBuffer] = useState("");

  const commit = useCallback(
    (raw: string) => {
      const parts = raw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      if (parts.length === 0) {
        setBuffer("");
        return;
      }
      const next = [...value];
      for (const p of parts) if (!next.includes(p)) next.push(p);
      onChange(next);
      setBuffer("");
    },
    [value, onChange],
  );

  const removeAt = (tag: string) => onChange(value.filter((t) => t !== tag));

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit(buffer);
    } else if (e.key === "Backspace" && buffer === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(inputBase, "flex min-h-[42px] cursor-text flex-wrap items-center gap-1.5 py-1.5")}
      onClick={(e) => {
        // Focusing the empty area should drop the caret into the input.
        if (e.target === e.currentTarget) e.currentTarget.querySelector("input")?.focus();
      }}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 py-0.5 pl-2 pr-1 text-xs text-foreground"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault();
              removeAt(tag);
            }}
            className="inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={buffer}
        onChange={(e) => {
          const v = e.target.value;
          // Commit immediately when a comma is typed or pasted.
          if (v.includes(",")) commit(v);
          else setBuffer(v);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => commit(buffer)}
        placeholder={value.length === 0 ? placeholder : ""}
        className="min-w-[7ch] flex-1 border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
      />
    </div>
  );
}

/** Labelled cluster used to break long forms into scannable groups. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
        <h3 className="mono-label shrink-0 text-muted-foreground">{title}</h3>
        <span className="h-px flex-1 bg-border" aria-hidden />
      </div>
      {children}
    </section>
  );
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select {...props} className={cn(inputBase, "cursor-pointer appearance-none pr-10", className)} />
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
    </div>
  );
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
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-3 rounded-full outline-none"
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 ease-out",
          "group-focus-visible:ring-4 group-focus-visible:ring-foreground/15",
          checked
            ? "border-transparent bg-brand"
            : "border-border bg-muted group-hover:bg-accent",
        )}
      >
        <span
          className={cn(
            "pointer-events-none inline-block h-[1.125rem] w-[1.125rem] transform rounded-full bg-background shadow-sm ring-1 ring-foreground/[0.06] transition-transform duration-200 ease-out",
            checked ? "translate-x-[1.375rem]" : "translate-x-[3px]",
          )}
        />
      </span>
      <span
        className={cn(
          "font-mono text-xs uppercase tracking-wider transition-colors",
          checked ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {label}
      </span>
    </button>
  );
}

type Variant = "primary" | "ghost" | "danger" | "subtle";
type Size = "sm" | "md";

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }
>(function Button({ variant = "primary", size = "md", type = "button", className, ...props }, ref) {
  const variants: Record<Variant, string> = {
    primary: "bg-brand shadow-sm hover:opacity-90",
    ghost: "border border-border bg-card text-foreground hover:border-foreground/30 hover:bg-accent/40",
    danger: "border border-destructive/40 text-destructive hover:border-destructive/60 hover:bg-destructive/10",
    subtle: "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
  };
  const sizes: Record<Size, string> = {
    sm: "gap-1.5 px-3 py-1.5 text-[0.7rem]",
    md: "gap-2 px-4 py-2.5 text-xs",
  };
  return (
    <button
      ref={ref}
      type={type}
      {...props}
      className={cn(
        "inline-flex items-center justify-center rounded-full font-mono uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
    />
  );
});

/** Square, icon-only button used for compact toolbar actions. */
export function IconButton({
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      {...props}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15 disabled:pointer-events-none disabled:opacity-40",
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
  flush = false,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Removes the inner padding so a full-bleed `ItemHeader` can sit flush. */
  flush?: boolean;
}) {
  const hasHeader = title !== "" || Boolean(actions);
  return (
    <section className={cn("surface overflow-hidden", className)}>
      {hasHeader ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          {title ? (
            <h2 className="flex min-w-0 items-center gap-2 font-grotesk text-base font-bold tracking-tight text-foreground">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
              <span className="truncate">{title}</span>
            </h2>
          ) : (
            <span aria-hidden />
          )}
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={flush ? "" : "space-y-4 p-5"}>{children}</div>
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
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-card font-mono text-[0.65rem] font-semibold text-muted-foreground">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="truncate font-grotesk text-sm font-semibold text-foreground">{title}</span>
      </span>
      <div className="flex shrink-0 items-center gap-1">
        <IconButton onClick={onUp} disabled={!canUp} aria-label="Move up" className="h-7 w-7">
          <ArrowUp className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton onClick={onDown} disabled={!canDown} aria-label="Move down" className="h-7 w-7">
          <ArrowDown className="h-3.5 w-3.5" />
        </IconButton>
        <IconButton
          onClick={onRemove}
          aria-label="Remove"
          className="h-7 w-7 hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </IconButton>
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

/**
 * Accessible confirmation modal. Closes on Escape or a backdrop click, locks
 * body scroll while open, and moves focus to the primary action.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "confirm",
  cancelLabel = "cancel",
  tone = "default",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const primaryRef = useRef<HTMLButtonElement>(null);
  const titleId = "confirm-dialog-title";
  const descId = "confirm-dialog-desc";

  const close = useCallback(() => {
    if (!busy) onCancel();
  }, [busy, onCancel]);

  useEffect(() => {
    if (!open) return;
    primaryRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
        onClick={close}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        className="surface relative w-full max-w-sm p-5 shadow-[0_24px_70px_-30px_hsl(var(--foreground)/0.5)] sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border",
              tone === "danger"
                ? "border-destructive/40 bg-destructive/10 text-destructive"
                : "border-border bg-card text-brand",
            )}
            aria-hidden
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h2 id={titleId} className="font-grotesk text-base font-bold tracking-tight text-foreground">
              {title}
            </h2>
            {description ? (
              <p id={descId} className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="ghost" size="sm" onClick={close} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            ref={primaryRef}
            variant={tone === "danger" ? "danger" : "primary"}
            size="sm"
            onClick={onConfirm}
            disabled={busy}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
