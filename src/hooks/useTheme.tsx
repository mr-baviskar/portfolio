import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Theme = "light" | "dark";

/** Pixel origin (usually the toggle that was clicked) a theme change grows from. */
export interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: Theme;
  setTheme: (t: Theme, origin?: ThemeOrigin) => void;
  toggleTheme: (origin?: ThemeOrigin) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ViewTransitionDocument = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("theme") as Theme | null;
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** All the DOM side-effects a theme change needs, in one idempotent place. */
function applyThemeToDom(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "dark" ? "#0D0D0D" : "#FCFCFD");
  try {
    localStorage.setItem("theme", theme);
  } catch {
    /* ignore */
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeToDom(theme);
  }, [theme]);

  /**
   * Change the theme. When `origin` is given — a click on the toggle — and the
   * browser supports the View Transitions API, the incoming theme is revealed
   * as a soft circle expanding from that point: one page-wide motion that
   * matches the site's material easing. Everything else (initial / system
   * theme, keyboard switches, reduced motion) swaps instantly.
   */
  const commit = useCallback((next: Theme, origin?: ThemeOrigin) => {
    const doc = document as ViewTransitionDocument;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!origin || typeof doc.startViewTransition !== "function" || reduce) {
      setThemeState(next);
      return;
    }

    const { x, y } = origin;
    // Radius to the farthest viewport corner so the circle fully covers it.
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${radius}px`);

    const transition = doc.startViewTransition(() => {
      // Apply the DOM class synchronously so the "after" snapshot is the new
      // theme before the browser captures it. React's state update can settle a
      // beat later — the class is what drives the visuals — so this avoids
      // blocking the main thread on a full synchronous commit (which is what
      // made the switch feel delayed on heavy pages).
      applyThemeToDom(next);
      setThemeState(next);
    });

    transition.finished
      .catch(() => {})
      .finally(() => {
        root.style.removeProperty("--theme-x");
        root.style.removeProperty("--theme-y");
        root.style.removeProperty("--theme-r");
      });
  }, []);

  const setTheme = useCallback((t: Theme, origin?: ThemeOrigin) => commit(t, origin), [commit]);
  const toggleTheme = useCallback(
    (origin?: ThemeOrigin) => commit(themeRef.current === "dark" ? "light" : "dark", origin),
    [commit],
  );

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme: theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
