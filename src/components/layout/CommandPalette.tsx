import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { useNavigate } from "react-router-dom";
import { smoothScrollTo } from "@/lib/smoothScroll";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  CornerDownLeft,
  FileText,
  FolderOpen,
  Home,
  Mail,
  Moon,
  Search,
  Sun,
  User,
  Wrench,
} from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { useTheme } from "@/hooks/useTheme";
import { socialIcon, socialName } from "@/components/ui/socialIcon";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  section: string;
  icon: ComponentType<{ className?: string }>;
  /** Project site favicon shown in place of the icon. */
  favicon?: { src: string; fallback: string };
  action: () => void;
}

/** A project's own icon plus a favicon-service fallback. */
const faviconFor = (url?: string) => {
  if (!url) return undefined;
  try {
    const { hostname } = new URL(url);
    return {
      src: `https://${hostname}/favicon.ico`,
      fallback: `https://icons.duckduckgo.com/ip3/${hostname}.ico`,
    };
  } catch {
    return undefined;
  }
};

/** Keycap token — absolute px on purpose (the page root is 81%). */
const KEYCAP =
  "inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[5px] bg-black/[0.06] px-[5px] text-[11px] font-medium leading-none text-foreground/70 dark:bg-white/[0.09]";

const NAVIGATE: { id: string; label: string; icon: CommandItem["icon"]; path: string }[] = [
  { id: "home", label: "Home", icon: Home, path: "/" },
  { id: "about", label: "About", icon: User, path: "/about" },
  { id: "experience", label: "Experience", icon: Briefcase, path: "/experience" },
  { id: "skills", label: "Skills", icon: Wrench, path: "/skills" },
  { id: "projects", label: "Projects", icon: FolderOpen, path: "/projects" },
  { id: "resume", label: "Résumé", icon: FileText, path: "/resume" },
  { id: "contact", label: "Contact", icon: Mail, path: "/#contact" },
];

/**
 * Command palette — grouped quick-switcher (Navigate / Socials / Projects /
 * Actions) in a frosted glass panel. Opens with ⌘/Ctrl+K, the navbar search
 * button or the `open-command-palette` window event, and supports wrap-around
 * arrow navigation, Enter to run and Esc to close.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { content } = useContent();
  const { resolvedTheme, setTheme } = useTheme();

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  }, []);

  // Lock body scroll while keeping the scrollbar's space, so opening the
  // palette never shifts the page sideways when the bar disappears.
  useEffect(() => {
    if (!open) return;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const previousOverflow = document.body.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [open]);

  const go = useCallback(
    (path: string) => {
      close();
      if (path.startsWith("mailto:") || path.startsWith("tel:")) {
        window.location.href = path;
      } else if (path.startsWith("http")) {
        window.open(path, "_blank", "noopener,noreferrer");
      } else if (path.includes("#")) {
        navigate("/");
        setTimeout(() => {
          const id = path.split("#")[1];
          smoothScrollTo(id);
        }, 400);
      } else {
        navigate(path);
      }
    },
    [close, navigate],
  );

  const commands = useMemo<CommandItem[]>(() => {
    const isDark = resolvedTheme === "dark";
    const nav: CommandItem[] = NAVIGATE.map((n) => ({
      id: n.id,
      label: n.label,
      section: "Navigate",
      icon: n.icon,
      action: () => go(n.path),
    }));

    const socials: CommandItem[] = (content.profile.socials ?? []).map((s, i) => ({
      id: `social-${i}-${s.label}`,
      label: socialName(s.href, s.label),
      section: "Socials",
      icon: socialIcon(s.href, s.label),
      action: () => go(s.href),
    }));

    const projects: CommandItem[] = content.projects.map((p) => {
      const site = faviconFor(p.live ?? p.github);
      return {
        id: `project-${p.id}`,
        label: p.title,
        section: "Projects",
        icon: FolderOpen,
        favicon: site ? { src: site.src, fallback: site.fallback } : undefined,
        action: () => go(`/projects/${p.id}`),
      };
    });

    const actions: CommandItem[] = [
      {
        id: "theme",
        label: isDark ? "Switch to Light Mode" : "Switch to Dark Mode",
        section: "Actions",
        icon: isDark ? Sun : Moon,
        action: () => {
          setTheme(isDark ? "light" : "dark");
          close();
        },
      },
    ];

    return [...nav, ...socials, ...projects, ...actions];
  }, [content.profile.socials, content.projects, resolvedTheme, go, close, setTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.section.toLowerCase().includes(q),
    );
  }, [query, commands]);

  const sections = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const arr = map.get(item.section) ?? [];
      arr.push(item);
      map.set(item.section, arr);
    }
    return map;
  }, [filtered]);

  // ⌘K / Ctrl+K toggle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Open via navbar search / floating button
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-command-palette", handler);
    return () => window.removeEventListener("open-command-palette", handler);
  }, []);

  // Reset + focus every time it opens.
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [open]);

  // Input-level navigation (Escape / arrows / Enter).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close, filtered, activeIndex]);

  // Keep the highlight valid as the result set changes.
  useEffect(() => setActiveIndex(0), [query]);
  useEffect(() => {
    setActiveIndex((i) => Math.min(i, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  // Scroll the active row into view.
  useEffect(() => {
    const active = listRef.current?.querySelector('[data-active="true"]');
    active?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  let flatIndex = -1;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 pt-[15vh] backdrop-blur-[2px] dark:bg-black/60"
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15 }}
            className="command-glass w-[560px] max-w-[calc(100vw-16px)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search row — left padding + gap line the icon up with row icons. */}
            <div className="flex items-center gap-[12px] border-b border-border/50 py-[12px] pl-[20px] pr-[16px]">
              <Search className="h-[16px] w-[16px] shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, projects, links…"
                aria-label="Search pages, projects, and actions"
                className="min-w-0 flex-1 border-none bg-transparent text-[16px] text-foreground outline-none placeholder:text-muted-foreground/70"
              />
              <kbd className={cn(KEYCAP, "shrink-0")}>esc</kbd>
            </div>

            {/* Command list */}
            <div ref={listRef} data-lenis-prevent className="max-h-[360px] overflow-y-auto p-[8px]">
              {filtered.length === 0 ? (
                <div className="py-[40px] text-center text-[14px] text-muted-foreground">
                  No matching actions
                </div>
              ) : (
                Array.from(sections.entries()).map(([section, items]) => (
                  <div key={section}>
                    <p className="px-[12px] pb-[4px] pt-[10px] text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
                      {section}
                    </p>
                    {items.map((item) => {
                      flatIndex += 1;
                      const idx = flatIndex;
                      const isActive = idx === activeIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-active={isActive}
                          aria-current={isActive ? "true" : undefined}
                          onClick={item.action}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={cn(
                            "flex w-full items-center gap-[12px] rounded-[12px] px-[12px] py-[10px] text-left transition-colors",
                            isActive ? "bg-muted text-foreground" : "hover:bg-muted/50",
                          )}
                        >
                          {item.favicon ? (
                            <img
                              src={item.favicon.src}
                              alt=""
                              width={16}
                              height={16}
                              loading="lazy"
                              data-fallback="0"
                              onError={(e) => {
                                const img = e.currentTarget;
                                if (img.dataset.fallback === "0") {
                                  img.dataset.fallback = "1";
                                  img.src = item.favicon!.fallback;
                                } else {
                                  img.style.visibility = "hidden";
                                }
                              }}
                              className="h-[16px] w-[16px] shrink-0 rounded-[3px] object-contain"
                            />
                          ) : (
                            <Icon className="h-[16px] w-[16px] shrink-0 text-muted-foreground" />
                          )}
                          <span className="min-w-0 flex-1 translate-y-[0.5px] truncate text-[14px] leading-[20px]">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer keycap hints */}
            <div className="flex items-center justify-between border-t border-border/50 px-[16px] py-[9px] text-[11px] leading-none text-muted-foreground/70">
              <span className="flex items-center gap-[4px]">
                <kbd className={KEYCAP}>↑</kbd>
                <kbd className={KEYCAP}>↓</kbd>
                <span className="ml-[3px]">navigate</span>
              </span>
              <span className="flex items-center gap-[4px]">
                <kbd className={KEYCAP}>
                  <CornerDownLeft className="h-[10px] w-[10px]" strokeWidth={2} />
                </kbd>
                <span>open</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
