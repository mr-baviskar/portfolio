import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/**
 * Tracks which content sections currently hold unsaved edits.
 *
 * Each editor registers itself through `useSectionDraft`, so the dashboard
 * shell can warn before a tab switch or a sign-out would silently discard
 * work — something a plain local `dirty` boolean in each editor can't see.
 */
interface DirtyValue {
  dirtyKeys: ReadonlySet<string>;
  setDirty: (key: string, dirty: boolean) => void;
  clear: () => void;
}

const DirtyContext = createContext<DirtyValue>({
  dirtyKeys: new Set(),
  setDirty: () => {},
  clear: () => {},
});

export function DirtyProvider({ children }: { children: ReactNode }) {
  const [dirtyKeys, setDirtyKeys] = useState<ReadonlySet<string>>(() => new Set());

  const setDirty = useCallback((key: string, dirty: boolean) => {
    setDirtyKeys((prev) => {
      // Return the same reference when nothing changed so consumers don't
      // re-render on every keystroke that keeps the set intact.
      if (dirty === prev.has(key)) return prev;
      const next = new Set(prev);
      if (dirty) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const clear = useCallback(() => setDirtyKeys(new Set()), []);

  const value = useMemo<DirtyValue>(() => ({ dirtyKeys, setDirty, clear }), [dirtyKeys, setDirty, clear]);

  return <DirtyContext.Provider value={value}>{children}</DirtyContext.Provider>;
}

export function useAdminDirty() {
  return useContext(DirtyContext);
}
