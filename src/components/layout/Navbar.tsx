import { useCallback, useEffect, useLayoutEffect, useMemo, useState, type CSSProperties } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { Command } from "lucide-react";
import { navItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { TextRoll } from "@/components/ui/TextRoll";
import { socialIcon } from "@/components/ui/socialIcon";
import { smoothScrollTo } from "@/lib/smoothScroll";

const EASE = [0.4, 0, 0.2, 1] as const;

/* A surface we can safely paint behind the notch: fully opaque, and not one
   of the layers that sit above the page (fade, nav, first-paint loader). */
const isClearColor = (color: string) => {
  if (!color || color === "transparent") return true;
  const match = color.match(/^rgba?\((.*)\)$/);
  if (!match) return false;
  const parts = match[1].split(/[,\s/]+/).filter(Boolean);
  return parts.length >= 4 && Number(parts[3]) < 0.98;
};

/* Safari only reliably accepts a hex theme-color, so normalise the sampled
   rgb() value before handing it to the status-bar meta. */
const toHexColor = (color: string) => {
  const match = color.match(/^rgba?\((.*)\)$/);
  if (!match) return color.startsWith("#") ? color : null;
  const [r, g, b] = match[1]
    .split(/[,\s/]+/)
    .filter(Boolean)
    .map(Number);
  if (![r, g, b].every(Number.isFinite)) return null;
  const hex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
};

/* Reads the colour actually painted behind the top edge, so the fade and the
   phone's status bar can follow whatever page is on screen: the plain theme
   background, the blogs paper, or a project's own palette. */
const readTopSurface = (): string | null => {
  if (typeof document === "undefined") return null;
  try {
    const stack = document.elementsFromPoint(Math.round(window.innerWidth / 2), 6);
    for (const node of stack) {
      if (!(node instanceof Element)) continue;
      /* Never sample the layers we paint ourselves, or the page can get stuck
         on the previous page's colour. */
      if (
        node === document.documentElement ||
        node === document.body ||
        node.closest(".nav-top-fade") ||
        node.closest("[data-nav-chrome]") ||
        node.closest("[data-app-loader]")
      )
        continue;
      const bg = getComputedStyle(node).backgroundColor;
      if (!isClearColor(bg)) return bg;
    }
    const token = getComputedStyle(document.documentElement)
      .getPropertyValue("--background")
      .trim();
    return token ? `hsl(${token})` : null;
  } catch {
    return null;
  }
};

/** Animated hamburger ⇄ close icon (single morphing path, transform only). */
function MenuToggleIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      strokeWidth={2.5}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 32 32"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("h-5 w-5 transition-transform ease-in-out", open && "-rotate-45", className)}
      style={{ transitionDuration: "500ms" }}
      aria-hidden
    >
      <path
        className={cn(
          "transition-all ease-in-out",
          open
            ? "[stroke-dasharray:20_300] [stroke-dashoffset:-32.42px]"
            : "[stroke-dasharray:12_63]",
        )}
        style={{ transitionDuration: "500ms" }}
        d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
      />
      <path d="M7 16 27 16" />
    </svg>
  );
}

const SUN_PARTS = [
  "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  "M12 3v1",
  "M12 20v1",
  "M3 12h1",
  "M20 12h1",
  "m18.364 5.636-.707.707",
  "m6.343 17.657-.707.707",
  "m5.636 5.636.707.707",
  "m17.657 17.657.707.707",
];

/** Sun/moon morph used in the navbar (transform + pathLength only). */
function SolarSwitch({ isDark }: { isDark: boolean }) {
  const duration = 0.7;
  const moonScale = useMotionValue(isDark ? 1 : 0);
  const sunScale = useMotionValue(isDark ? 0 : 1);
  const moonPath = useTransform(moonScale, [0.6, 1], [0, 1]);
  const sunPath = useTransform(sunScale, [0.6, 1], [0, 1]);

  useEffect(() => {
    moonScale.set(isDark ? 1 : 0);
    sunScale.set(isDark ? 0 : 1);
  }, [isDark, moonScale, sunScale]);

  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="block" aria-hidden>
      {SUN_PARTS.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          transition={{ duration }}
          style={{ pathLength: sunPath, scale: sunScale, transformOrigin: "50% 50%" }}
        />
      ))}
      <motion.path
        d="M12 3a6.364 6.364 0 0 0 9 9 9 9 0 1 1-9-9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        transition={{ duration }}
        style={{ pathLength: moonPath, scale: moonScale, transformOrigin: "50% 50%" }}
      />
    </svg>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { content } = useContent();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  /* Keep the fade and the notch/status-bar colour on the page's own surface. */
  const [topSurface, setTopSurface] = useState<string | null>(null);

  useLayoutEffect(() => {
    let frame = 0;
    let themeSettle = 0;
    const settleTimers: number[] = [];

    const measure = () => {
      const color = readTopSurface();
      if (!color) return;
      setTopSurface(color);
      /* The canvas behind the notch/overscroll must match too, not only the
         theme background — otherwise a page with its own palette shows the
         wrong bar above it. Keep this on <html> only: writing it onto <body>
         pollutes the next sample and makes the fade stick to the old page. */
      document.documentElement.style.backgroundColor = color;
      const hex = toHexColor(color);
      if (hex) {
        document.querySelector('meta[name="theme-color"]')?.setAttribute("content", hex);
      }
    };

    /* Measure before the first paint so the top edge never flashes the theme
       colour on a page with its own palette. */
    measure();
    frame = window.requestAnimationFrame(measure);
    settleTimers.push(window.setTimeout(measure, 650));
    settleTimers.push(window.setTimeout(measure, 1100));
    settleTimers.push(window.setTimeout(measure, 2600));
    window.addEventListener("resize", measure);

    /* The theme flips a class on <html>; re-read once the new background is
       actually painted so the top edge never waits for a reload. */
    const themeObserver = new MutationObserver(() => {
      window.requestAnimationFrame(measure);
      window.clearTimeout(themeSettle);
      themeSettle = window.setTimeout(measure, 600);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(themeSettle);
      settleTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("resize", measure);
      themeObserver.disconnect();
    };
  }, [location.pathname, resolvedTheme]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  // Lock body scroll while the mobile menu is expanded.
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      document.body.style.overflow = "hidden";
      root.style.overflow = "hidden";
      root.classList.add("nav-menu-open");
    } else {
      document.body.style.overflow = "";
      root.style.overflow = "";
      root.classList.remove("nav-menu-open");
    }
    return () => {
      document.body.style.overflow = "";
      root.style.overflow = "";
      root.classList.remove("nav-menu-open");
    };
  }, [open]);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      if (href.startsWith("/#")) {
        const id = href.split("#")[1];
        navigate("/");
        setTimeout(() => smoothScrollTo(id), 80);
      } else {
        navigate(href);
      }
    },
    [navigate],
  );

  const openSearch = () => window.dispatchEvent(new Event("open-command-palette"));

  // Owner-controlled: the dashboard decides which pages appear here. Falls back
  // to the built-in set only when no links have been configured at all.
  const configured = content.settings.navLinks;
  const links = configured && configured.length > 0 ? configured.filter((l) => l.visible) : navItems;

  // Liquid-glass optics: the bar only earns its frosted surface once it floats
  // over content, so the top of every page stays visually open.
  const glassStyle = useMemo(() => {
    if (!scrolled) return undefined;
    return {
      backgroundColor: isDark ? "rgba(13, 13, 13, 0.65)" : "rgba(252, 252, 253, 0.75)",
      backdropFilter: "blur(16px) saturate(130%)",
      WebkitBackdropFilter: "blur(16px) saturate(130%)",
      borderColor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)",
      boxShadow: isDark
        ? "0 12px 30px rgba(0, 0, 0, 0.25), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)"
        : "0 12px 30px rgba(0, 0, 0, 0.06), inset 0 1px 1px 0 rgba(255, 255, 255, 0.8)",
    };
  }, [scrolled, isDark]);

  // Expanding menu uses a slightly stronger frost so links stay crisp over it.
  const mobileGlassStyle = useMemo(() => {
    if (open) {
      return {
        backgroundColor: isDark ? "rgba(13, 13, 13, 0.94)" : "rgba(252, 252, 253, 0.95)",
        backdropFilter: "blur(24px) saturate(140%)",
        WebkitBackdropFilter: "blur(24px) saturate(140%)",
        borderColor: scrolled
          ? isDark
            ? "rgba(255, 255, 255, 0.12)"
            : "rgba(0, 0, 0, 0.08)"
          : "transparent",
        boxShadow: scrolled
          ? isDark
            ? "0 16px 40px rgba(0, 0, 0, 0.4), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)"
            : "0 16px 40px rgba(0, 0, 0, 0.08), inset 0 1px 1px 0 rgba(255, 255, 255, 0.8)"
          : "none",
      };
    }
    return glassStyle;
  }, [open, scrolled, isDark, glassStyle]);

  const socials = content.profile.socials ?? [];

  return (
    <>
      {/* Soft top edge behind the floating bar: content dissolves as it reaches
          the top of the viewport instead of clipping at the bar. */}
      <div
        className={cn("nav-top-fade", isDark ? "nav-top-fade--dark" : "nav-top-fade--light")}
        style={topSurface ? ({ "--page-fade-color": topSurface } as CSSProperties) : undefined}
        aria-hidden
      />

      {/* Full-screen frost behind the open mobile menu, so the page content
          peeking around the floating panel is blurred too. Sits below the bar
          (z-50) and above the page, and only exists on phones. */}
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed inset-0 z-[45] bg-background/40 backdrop-blur-2xl backdrop-saturate-150 md:hidden"
            aria-hidden
          />
        ) : null}
      </AnimatePresence>

      {/* Fixed wrapper */}
      <div
        data-nav-chrome
        className={cn(
          "fixed inset-x-0 top-0 z-50 w-full transition-all duration-300 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)]",
          scrolled ? "px-4 pt-3 md:px-8" : "px-0 pt-0",
        )}
      >
        {/* Desktop / tablet floating bar */}
        <nav
          aria-label="Primary"
          style={glassStyle}
          className={cn(
            "mx-auto hidden w-full max-w-5xl items-center justify-between transition-all duration-300 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] md:flex",
            scrolled
              ? "h-[52px] rounded-2xl border px-5"
              : "h-16 rounded-none border border-transparent bg-transparent px-6 md:px-12",
          )}
        >
          <Link
            to="/"
            aria-label={`${content.profile.name} — home`}
            className="font-grotesk text-xl font-semibold tracking-tight text-foreground"
          >
            <TextRoll>{content.profile.wordmark}</TextRoll>
            <span className="text-brand">.</span>
          </Link>

          <div className="mr-10 flex items-center gap-8">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search (Command K)"
              title="Search (⌘K)"
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center p-0 leading-none text-muted-foreground transition-colors hover:text-foreground"
            >
              <Command className="h-[14px] w-[14px] shrink-0" strokeWidth={2.5} />
            </button>
            {links.map((item) => (
              <Link
                key={item.label}
                to={item.href.startsWith("/#") ? "/" : item.href}
                onClick={(e) => {
                  if (item.href.startsWith("/#")) {
                    e.preventDefault();
                    go(item.href);
                  }
                }}
                className="text-base font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground"
              >
                <TextRoll>{item.label}</TextRoll>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => setTheme(isDark ? "light" : "dark", { x: e.clientX, y: e.clientY })}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              aria-pressed={isDark}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
            >
              <SolarSwitch isDark={isDark} />
            </button>
          </div>
        </nav>

        {/* Mobile: one container that expands to fill the screen. */}
        <motion.div
          style={mobileGlassStyle}
          animate={{
            height: open ? (scrolled ? "calc(100dvh - 24px)" : "100dvh") : scrolled ? 48 : 56,
          }}
          transition={{ duration: 0.5, ease: EASE }}
          className={cn(
            "flex flex-col overflow-hidden transition-all duration-300 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] md:hidden",
            scrolled && open
              ? "mx-auto max-w-[95%] rounded-2xl border"
              : scrolled
                ? "mx-auto max-w-[95%] rounded-2xl border"
                : open
                  ? "border border-transparent"
                  : "border border-transparent bg-transparent",
          )}
        >
          {/* Header row — always visible */}
          <div
            className={cn(
              "flex shrink-0 items-center justify-between",
              scrolled ? "h-[48px] px-4" : "h-14 px-6",
            )}
          >
            <Link
              to="/"
              onClick={() => setOpen(false)}
              aria-label={`${content.profile.name} — home`}
              className="font-grotesk text-lg font-semibold tracking-tight text-foreground"
            >
              <TextRoll>{content.profile.wordmark}</TextRoll>
              <span className="text-brand">.</span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen((p) => !p)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="z-[60] flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors"
            >
              <MenuToggleIcon open={open} />
            </button>
          </div>

          {/* Menu content — revealed by the height animation */}
          <AnimatePresence>
            {open ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: 0.15 }}
                data-lenis-prevent
                className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-6 pt-6"
              >
                {links.map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 + 0.2, duration: 0.3, ease: EASE }}
                  >
                    <button
                      type="button"
                      onClick={() => go(item.href)}
                      className="block w-full rounded-xl px-4 py-4 text-left text-[2rem] font-bold text-foreground/70 transition-colors hover:bg-muted/50 hover:text-foreground"
                    >
                      {item.label}
                    </button>
                  </motion.div>
                ))}

                {/* Search */}
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: links.length * 0.05 + 0.2, duration: 0.3, ease: EASE }}
                  className="mt-4"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setTimeout(openSearch, 120);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-4 text-lg font-semibold text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                  >
                    <Command className="h-5 w-5" />
                    Search...
                  </button>
                </motion.div>

                {/* Theme toggle */}
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: (links.length + 1) * 0.05 + 0.2, duration: 0.3, ease: EASE }}
                  className="mt-2"
                >
                  <button
                    type="button"
                    onClick={(e) => setTheme(isDark ? "light" : "dark", { x: e.clientX, y: e.clientY })}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-4 text-lg font-semibold text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                  >
                    <SolarSwitch isDark={isDark} />
                    {isDark ? "Light Mode" : "Dark Mode"}
                  </button>
                </motion.div>

                {/* Social links */}
                {socials.length > 0 ? (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (links.length + 2) * 0.05 + 0.2, duration: 0.3, ease: EASE }}
                    className="mt-auto pb-6 pt-6"
                  >
                    <div className="flex items-center justify-center gap-5 border-t border-border/50 pt-4">
                      {socials.slice(0, 6).map((social) => {
                        const Icon = socialIcon(social.href, social.label);
                        return (
                          <a
                            key={`${social.label}-${social.href}`}
                            href={social.href}
                            target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                            rel="noopener noreferrer"
                            aria-label={social.label}
                            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                          >
                            <Icon className="h-6 w-6" />
                          </a>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : null}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Spacer */}
      <div className="h-14 md:h-16" />
    </>
  );
}
