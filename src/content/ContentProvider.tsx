import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence } from "framer-motion";
import { api, ApiError } from "@/lib/api";
import { defaultContent } from "@/content/defaultContent";
import type { ContentKey, ContentMap, GalleryItem } from "@/content/types";
import { useTheme } from "@/hooks/useTheme";
import { IntroLoader } from "@/components/layout/IntroLoader";

declare global {
  interface Window {
    /**
     * The owner's saved sections, baked into the HTML at build time by
     * `scripts/prerender.mjs` (served as `/portfolio-content.js`). When present
     * the very first paint already shows the owner's data — no flash of the
     * bundled defaults before the API answers.
     */
    __PORTFOLIO_CONTENT__?: Partial<ContentMap>;
  }
}

/** Build-time content, available before React boots (undefined in `vite dev`). */
const injectedContent: Partial<ContentMap> | undefined =
  typeof window !== "undefined" ? window.__PORTFOLIO_CONTENT__ : undefined;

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

/**
 * Gallery shots saved before they carried captions were stored as plain URL
 * strings. Coerce any legacy strings into `{ src }` objects so the renderer can
 * treat every entry uniformly.
 */
function withGalleryItems(content: ContentMap): ContentMap {
  const projects = (content.projects ?? []).map((p) => {
    const raw = p.screenshots as unknown;
    if (!Array.isArray(raw)) return p;
    const shots = raw
      .map((s) => (typeof s === "string" ? { src: s } : (s as GalleryItem)))
      .filter((s) => s && typeof s.src === "string" && s.src.trim() !== "");
    return { ...p, screenshots: shots };
  });
  return { ...content, projects };
}

/**
 * Content saved before the footer had its own link list has no `footerSocials`.
 * Seed it from the hero links so the footer is never empty and the owner starts
 * from a familiar set in the dashboard.
 */
function withFooterSocials(content: ContentMap): ContentMap {
  const profile = content.profile;
  if (Array.isArray(profile?.footerSocials)) return content;
  return { ...content, profile: { ...profile, footerSocials: profile?.socials ?? [] } };
}

/**
 * Content saved before the navbar became owner-editable has no `navLinks`.
 * Seed it from the bundled defaults so the navbar is never empty and the owner
 * starts from the familiar set in the dashboard.
 */
function withNavLinks(content: ContentMap): ContentMap {
  const s = content.settings;
  if (Array.isArray(s?.navLinks) && s.navLinks.length > 0) return content;
  return { ...content, settings: { ...s, navLinks: defaultContent.settings.navLinks } };
}

/** Bring any loaded content up to the current shape before it is rendered. */
function hydrate(content: ContentMap): ContentMap {
  return withNavLinks(withFooterSocials(withGalleryItems(withBuiltInSections(content))));
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const { setTheme } = useTheme();
  // The owner's saved content (Postgres) is the single source of truth. We still
  // seed state with the build-time content so an unreachable API has something
  // to fall back on, but the app stays behind the boot splash until the live
  // content actually answers — otherwise a page reload would first paint an
  // older, build-baked copy of the owner's data before the current row loads.
  // Gating every page on the API guarantees the freshest data, never a flash of
  // previously removed/updated content.
  const [content, setContent] = useState<ContentMap>(() =>
    hydrate({ ...defaultContent, ...(injectedContent ?? {}) } as ContentMap),
  );
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  // The owner's default theme is applied at most once per page load, so a
  // later manual toggle from the navbar is never overridden.
  const appliedDefaultTheme = useRef(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    // Fetch the site content and the auth state in parallel, and reveal the app
    // the moment the content lands — the owner check never blocks the first
    // paint, so there is no avoidable delay.
    await Promise.all([
      api
        .getContent()
        .then(({ content: remote }) => {
          setContent(hydrate({ ...defaultContent, ...remote } as ContentMap));
          setOffline(false);
        })
        .catch(() => {
          // API unreachable — keep rendering whatever we already have.
          setOffline(true);
        })
        .finally(() => setReady(true)),
      api
        .me()
        .then((me) => setIsOwner(me.authenticated))
        .catch(() => setIsOwner(false)),
    ]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Safety net: if the API never answers, reveal the app after a grace period
  // rather than leaving the splash up forever.
  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => setReady(true), 4000);
    return () => clearTimeout(t);
  }, [ready]);

  // Apply owner-selected theme tokens live.
  useEffect(() => {
    const s = content.settings;
    if (!s) return;
    const root = document.documentElement;
    if (s.accent) root.style.setProperty("--brand", s.accent);
    if (s.justifyText) root.dataset.justify = "true";
    else delete root.dataset.justify;
    if (!appliedDefaultTheme.current) {
      appliedDefaultTheme.current = true;
      if (!hadExplicitTheme && (s.defaultTheme === "dark" || s.defaultTheme === "light")) {
        setTheme(s.defaultTheme);
      }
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
      try {
        await api.saveContent(key, value);
      } catch (err) {
        // An expired session is reported as 401 — drop back to the login gate
        // rather than leaving the owner editing against a dead session.
        if (err instanceof ApiError && err.status === 401) setIsOwner(false);
        throw err;
      }
      setContent((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const uploadMedia = useCallback(
    async (input: { filename: string; mime: string; dataBase64: string }) => {
      try {
        return await api.uploadMedia(input);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) setIsOwner(false);
        throw err;
      }
    },
    [],
  );

  const value = useMemo<ContentContextValue>(
    () => ({ content, loading, offline, isOwner, refresh, login, logout, saveSection, uploadMedia }),
    [content, loading, offline, isOwner, refresh, login, logout, saveSection, uploadMedia],
  );

  return (
    <ContentContext.Provider value={value}>
      <AnimatePresence>
        {ready ? (
          <Fragment key="app">{children}</Fragment>
        ) : (
          <IntroLoader key="boot" />
        )}
      </AnimatePresence>
    </ContentContext.Provider>
  );
}

export function useContent(): ContentContextValue {
  return useContext(ContentContext);
}

/** Convenience: the settings document, always defined. */
export function useSettings() {
  return useContent().content.settings;
}
