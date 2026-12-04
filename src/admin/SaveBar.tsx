import { AlertCircle, Check, Loader2, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/admin/ui";

export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  error,
  sticky = true,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onReset?: () => void;
  error?: string | null;
  sticky?: boolean;
}) {
  return (
    <div
      className={cn(
        "z-20 mb-4 overflow-hidden rounded-[var(--radius)] border bg-background/90 backdrop-blur",
        error ? "border-destructive/40" : "border-border",
        sticky ? "sticky top-0" : "",
      )}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        {dirty ? (
          <span className="flex items-center gap-1.5 font-mono text-xs text-amber-500">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            unsaved changes
          </span>
        ) : (
          <span className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
            <Check className="h-3.5 w-3.5 text-brand" />
            all changes saved
          </span>
        )}
        <div className="flex gap-2">
          {onReset && dirty ? (
            <Button variant="ghost" onClick={onReset}>
              reset
            </Button>
          ) : null}
          <Button onClick={onSave} disabled={!dirty || saving}>
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            save
          </Button>
        </div>
      </div>
      {error ? (
        <div className="flex items-start gap-2 border-t border-destructive/40 bg-destructive/10 px-4 py-2 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="break-words">{error}</span>
        </div>
      ) : null}
    </div>
  );
}
