import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { pruneDraft } from "@/admin/pruneDraft";
import type { ContentKey, ContentMap } from "@/content/types";

/**
 * Local editable copy of one content section, with dirty tracking and save.
 *
 * The draft re-syncs from the provider only when *this* section's value
 * changes on the server — not whenever any section changes. That means saving
 * (or reloading) one section never discards unsaved edits made in another.
 */
export function useSectionDraft<K extends ContentKey>(key: K) {
  const { content, saveSection } = useContent();
  const serverValue = content[key];
  const [draft, setDraftState] = useState<ContentMap[K]>(serverValue);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraftState(serverValue);
    setDirty(false);
    setError(null);
    // Only re-sync when this section's own value changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverValue]);

  const set = useCallback((updater: (prev: ContentMap[K]) => ContentMap[K]) => {
    setDraftState((prev) => updater(prev));
    setDirty(true);
    setError(null);
  }, []);

  const reset = useCallback(() => {
    setDraftState(serverValue);
    setDirty(false);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverValue]);

  const save = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const pruned = pruneDraft(key, draft);
      await saveSection(key, pruned);
      toast.success("Changes saved");
      setDirty(false);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.issues?.length
            ? err.issues.join(" · ")
            : err.message
          : "Save failed";
      setError(message);
      toast.error(`Save failed: ${message}`);
    } finally {
      setSaving(false);
    }
  }, [key, draft, saveSection]);

  return { draft, set, save, saving, dirty, reset, error };
}
