import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import { Command } from "lucide-react";
import { navItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { TextRoll } from "@/components/ui/TextRoll";
import { socialIcon } from "@/components/ui/socialIcon";

const EASE = [0.4, 0, 0.2, 1] as const;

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
    } else {
      document.body.style.overflow = "";
      root.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      root.style.overflow = "";
    };
  }, [open]);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      if (href.startsWith("/#")) {
        const id = href.split("#")[1];
        navigate("/");
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80);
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

  const socials = content.profile.socials ?? [];

  return (
    <>
      {/* Soft top edge behind the floating bar: content dissolves as it reaches
          the top of the viewport instead of clipping hard at the bar. */}
      <div className="nav-top-fade" aria-hidden />

      {/* Fixed wrapper */}
      <div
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
              : "h-16 rounded-none border border-transparent px-6 md:px-12",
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
              className="tap-target inline-flex shrink-0 items-center justify-center p-0 leading-none text-muted-foreground transition-colors hover:text-foreground"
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

          <button
            type="button"
            onClick={() => setTheme(isDark ? "light" : "dark")}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-pressed={isDark}
            className="tap-target flex items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
          >
            <SolarSwitch isDark={isDark} />
          </button>
        </nav>

        {/* Mobile: one container that expands to fill the screen. */}
        <motion.div
          style={
            open
              ? {
                  backgroundColor: isDark
                    ? "rgba(13, 13, 13, 0.72)"
                    : "rgba(252, 252, 253, 0.72)",
                  backdropFilter: "blur(26px) saturate(150%)",
                  WebkitBackdropFilter: "blur(26px) saturate(150%)",
                }
              : glassStyle
          }
          animate={{ height: open ? (scrolled ? "calc(100dvh - 24px)" : "100dvh") : scrolled ? 48 : 56 }}
          transition={{ duration: 0.5, ease: EASE }}
          className={cn(
            "flex flex-col overflow-hidden transition-all duration-300 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] md:hidden",
            scrolled ? "mx-auto max-w-[95%] rounded-2xl border" : "border border-transparent",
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
              className="tap-target z-[60] flex items-center justify-center rounded-full text-foreground transition-colors"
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
                className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-6 pb-6 pt-6"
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
                    onClick={() => setTheme(isDark ? "light" : "dark")}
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
                    <div className="flex items-center justify-center gap-2 border-t border-border/50 pt-4">
                      {socials.slice(0, 6).map((social) => {
                        const Icon = socialIcon(social.href, social.label);
                        return (
                          <a
                            key={`${social.label}-${social.href}`}
                            href={social.href}
                            target={social.href.startsWith("mailto:") ? undefined : "_blank"}
                            rel="noopener noreferrer"
                            aria-label={social.label}
                            className="tap-target inline-flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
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
    </>
  );
}
