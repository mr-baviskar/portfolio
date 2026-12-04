import { AlertCircle, Loader2, Save } from "lucide-react";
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
      className={
        "z-20 mb-4 rounded-lg border border-border bg-background/90 backdrop-blur " +
        (sticky ? "sticky top-0" : "")
      }
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        <span className="font-mono text-xs text-muted-foreground">
          {dirty ? "● unsaved changes" : "✓ all changes saved"}
        </span>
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
