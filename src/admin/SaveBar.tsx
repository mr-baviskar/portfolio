import { Loader2, Save } from "lucide-react";
import { Button } from "@/admin/ui";

export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  sticky = true,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onReset?: () => void;
  sticky?: boolean;
}) {
  return (
    <div
      className={
        "z-20 mb-4 flex items-center justify-between gap-3 rounded-md border border-border bg-background/90 px-4 py-2.5 backdrop-blur " +
        (sticky ? "sticky top-0" : "")
      }
    >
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
  );
}
