import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";
import { defaultContent } from "@/content/defaultContent";
import type { ContentKey, ContentMap } from "@/content/types";
import { useTheme } from "@/hooks/useTheme";

/** Captured before React mounts so we can tell a real user choice from a default. */
const hadExplicitTheme =
  typeof window !== "undefined" &&
  (localStorage.getItem("theme") === "light" || localStorage.getItem("theme") === "dark");

interface UploadResult {
  id: string;
  url: string;
  mime: string;
  size: number;
}

interface ContentContextValue {
  content: ContentMap;
  loading: boolean;
  offline: boolean;
  isOwner: boolean;
  refresh: () => Promise<void>;
  login: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  saveSection: <K extends ContentKey>(key: K, value: ContentMap[K]) => Promise<void>;
  uploadMedia: (input: { filename: string; mime: string; dataBase64: string }) => Promise<UploadResult>;
}

const fallback: ContentContextValue = {
  content: defaultContent,
  loading: false,
  offline: true,
  isOwner: false,
  refresh: async () => {},
  login: async () => {},
  logout: async () => {},
  saveSection: async () => {},
  uploadMedia: async () => ({ id: "", url: "", mime: "", size: 0 }),
};

const ContentContext = createContext<ContentContextValue>(fallback);

/**
 * Guarantees every built-in homepage section is present in the saved section
 * order. Content saved before a new section shipped would otherwise omit it —
 * this appends the missing built-ins so they can be toggled from the admin.
 */
function withBuiltInSections(content: ContentMap): ContentMap {
  const order = [...content.settings.sectionOrder];
  const present = new Set(order.map((s) => s.id));
  for (const section of defaultContent.settings.sectionOrder) {
    if (!present.has(section.id)) order.push(section);
  }
  return { ...content, settings: { ...content.settings, sectionOrder: order } };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();
  const [content, setContent] = useState<ContentMap>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [isOwner, setIsOwner] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { content: remote } = await api.getContent();
      setContent(withBuiltInSections({ ...defaultContent, ...remote } as ContentMap));
      setOffline(false);
    } catch {
      // API unreachable — keep rendering the bundled defaults.
      setOffline(true);
    }
    try {
      const me = await api.me();
      setIsOwner(me.authenticated);
    } catch {
      setIsOwner(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Apply owner-selected theme tokens live.
  useEffect(() => {
    const s = content.settings;
    if (!s) return;
    const root = document.documentElement;
    if (s.accent) root.style.setProperty("--brand", s.accent);
    if (s.glow) root.style.setProperty("--glow-color", s.glow);
    if (!hadExplicitTheme && (s.defaultTheme === "dark" || s.defaultTheme === "light")) {
      setTheme(s.defaultTheme);
    }
  }, [content.settings, setTheme]);

  const login = useCallback(async (password: string) => {
    await api.login(password);
    setIsOwner(true);
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setIsOwner(false);
  }, []);

  const saveSection = useCallback(
    async <K extends ContentKey>(key: K, value: ContentMap[K]) => {
      await api.saveContent(key, value);
      setContent((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const uploadMedia = useCallback(
    (input: { filename: string; mime: string; dataBase64: string }) => api.uploadMedia(input),
    [],
  );

  const value = useMemo<ContentContextValue>(
    () => ({ content, loading, offline, isOwner, refresh, login, logout, saveSection, uploadMedia }),
    [content, loading, offline, isOwner, refresh, login, logout, saveSection, uploadMedia],
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  return useContext(ContentContext);
}

/** Convenience: the settings document, always defined. */
export function useSettings() {
  return useContent().content.settings;
}
