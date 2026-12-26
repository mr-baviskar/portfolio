import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { useAdminDirty } from "@/admin/dirty";
import { pruneDraft } from "@/admin/pruneDraft";
import { validateSection } from "@/admin/validation";
import type { ContentKey, ContentMap } from "@/content/types";

/**
 * Local editable copy of one content section, with dirty tracking, client-side
 * validation and save.
 *
 * The draft re-syncs from the provider only when *this* section's value
 * changes on the server — not whenever any section changes. That means saving
 * (or reloading) one section never discards unsaved edits made in another.
 */
export function useSectionDraft<K extends ContentKey>(key: K) {
  const { content, saveSection } = useContent();
  const { setDirty: markDirty } = useAdminDirty();
  const serverValue = content[key];
  const [draft, setDraftState] = useState<ContentMap[K]>(serverValue);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only surface validation once the owner has actually edited the section.
  const issues = useMemo(() => (dirty ? validateSection(key, draft) : []), [key, draft, dirty]);

  useEffect(() => {
    setDraftState(serverValue);
    setDirty(false);
    setError(null);
    // Only re-sync when this section's own value changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverValue]);

  // Publish this section's dirty state so the dashboard shell can warn before
  // a tab switch or sign-out discards unsaved work.
  useEffect(() => {
    markDirty(key, dirty);
    return () => markDirty(key, false);
  }, [key, dirty, markDirty]);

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
    const problems = validateSection(key, draft);
    if (problems.length > 0) {
      setError(null);
      toast.error(problems.length === 1 ? problems[0] : `Fix ${problems.length} issues before saving`);
      return;
    }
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

  // Ctrl/⌘+S saves the section from anywhere on the page, so the Save button
  // never has to be clicked. Default is prevented to suppress the browser's
  // own "save page" dialog while editing the admin.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === "s" || e.key === "S")) {
        e.preventDefault();
        if (dirty && !saving) void save();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dirty, saving, save]);

  return { draft, set, save, saving, dirty, reset, error, issues };
}
