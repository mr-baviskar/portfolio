import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import type { ContentKey, ContentMap } from "@/content/types";

/**
 * Local editable copy of one content section, with dirty tracking and save.
 * Re-syncs automatically whenever the provider's value changes (initial load,
 * refresh, or a successful save).
 */
export function useSectionDraft<K extends ContentKey>(key: K) {
  const { content, saveSection } = useContent();
  const [draft, setDraftState] = useState<ContentMap[K]>(content[key]);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDraftState(content[key]);
    setDirty(false);
  }, [content, key]);

  const set = useCallback((updater: (prev: ContentMap[K]) => ContentMap[K]) => {
    setDraftState((prev) => updater(prev));
    setDirty(true);
  }, []);

  const reset = useCallback(() => {
    setDraftState(content[key]);
    setDirty(false);
  }, [content, key]);

  const save = useCallback(async () => {
    setSaving(true);
    try {
      await saveSection(key, draft);
      toast.success("Changes saved");
      setDirty(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? `Save failed: ${err.message}` : "Save failed");
    } finally {
      setSaving(false);
    }
  }, [key, draft, saveSection]);

  return { draft, set, save, saving, dirty, reset };
}
