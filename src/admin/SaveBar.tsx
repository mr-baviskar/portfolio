import { AlertCircle, Check, Loader2, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/admin/ui";

export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  error,
  issues,
  sticky = true,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onReset?: () => void;
  /** Server error from the last save attempt. */
  error?: string | null;
  /** Client-side validation problems that block saving. */
  issues?: string[];
  sticky?: boolean;
}) {
  const invalid = Boolean(issues && issues.length > 0);
  const blocked = invalid || Boolean(error);
  // Platform-aware hint for the Ctrl/⌘+S save shortcut.
  const mod =
    typeof navigator !== "undefined" && /Mac|iP(hone|ad|od)/.test(navigator.userAgent) ? "⌘" : "Ctrl";

  return (
    <div
      className={cn(
        "z-20 mb-5 overflow-hidden rounded-2xl border bg-card/85 shadow-sm backdrop-blur-xl transition-colors",
        blocked ? "border-destructive/50" : dirty ? "border-amber-500/40" : "border-border",
        sticky ? "sticky top-[7.25rem] lg:top-20" : "",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        {invalid ? (
          <span className="flex items-center gap-2 font-mono text-xs text-destructive" role="status">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {issues!.length} {issues!.length === 1 ? "issue" : "issues"} to fix
          </span>
        ) : dirty ? (
          <span className="flex items-center gap-2 font-mono text-xs text-amber-500">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse-ring" />
            unsaved changes
          </span>
        ) : (
          <span className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand/10">
              <Check className="h-3 w-3 text-brand" />
            </span>
            all changes saved
          </span>
        )}
        <div className="flex gap-2">
          {onReset && dirty ? (
            <Button variant="ghost" size="sm" onClick={onReset} disabled={saving}>
              reset
            </Button>
          ) : null}
          <Button size="sm" onClick={onSave} disabled={!dirty || saving || invalid}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            save
            <kbd className="ml-0.5 hidden rounded border border-current/30 px-1 py-px text-[0.6rem] leading-none opacity-70 sm:inline-block">
              {mod}+S
            </kbd>
          </Button>
        </div>
      </div>

      {invalid ? (
        <ul className="space-y-1 border-t border-destructive/40 bg-destructive/10 px-4 py-2.5 text-xs text-destructive">
          {issues!.slice(0, 6).map((issue) => (
            <li key={issue} className="flex items-start gap-2">
              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-destructive" aria-hidden />
              <span className="break-words">{issue}</span>
            </li>
          ))}
          {issues!.length > 6 ? <li className="pl-3 opacity-80">+{issues!.length - 6} more</li> : null}
        </ul>
      ) : error ? (
        <div className="flex items-start gap-2 border-t border-destructive/40 bg-destructive/10 px-4 py-2 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      ) : null}
    </div>
  );
}
