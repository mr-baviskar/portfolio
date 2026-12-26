import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { navItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { TextRoll } from "@/components/ui/TextRoll";

const EASE = [0.4, 0, 0.2, 1] as const;

/** Animated hamburger ⇄ close icon (transform/opacity only). */
function MenuToggleIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-4 w-5" aria-hidden>
      <motion.span
        className="absolute left-0 top-0 h-[2px] w-5 rounded-full bg-current"
        animate={open ? { y: 7, rotate: 45 } : { y: 0, rotate: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      />
      <motion.span
        className="absolute left-0 top-[7px] h-[2px] w-5 rounded-full bg-current"
        animate={open ? { opacity: 0, scaleX: 0.5 } : { opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.25, ease: EASE }}
      />
      <motion.span
        className="absolute left-0 top-[14px] h-[2px] w-5 rounded-full bg-current"
        animate={open ? { y: -7, rotate: -45 } : { y: 0, rotate: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      />
    </span>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { content } = useContent();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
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

  const isActive = (href: string) =>
    href === "/" ? location.pathname === "/" : location.pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Desktop / tablet floating bar */}
      <div
        className={cn(
          "mx-auto w-full max-w-5xl px-6 transition-all duration-300",
          scrolled ? "mt-3" : "mt-0",
        )}
      >
        <nav
          aria-label="Primary"
          className={cn(
            "flex w-full items-center justify-between transition-all duration-300",
            scrolled
              ? "h-[52px] rounded-2xl border border-border bg-background/70 px-4 shadow-[0_12px_30px_-18px_hsl(var(--foreground)/0.4)] backdrop-blur-xl"
              : "h-16 border-b border-transparent px-1",
          )}
        >
          <Link
            to="/"
            aria-label={`${content.profile.name} — home`}
            className="flex items-center gap-2 font-grotesk text-lg font-bold tracking-tight text-foreground"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-brand animate-pulse-ring" />
            <TextRoll>{content.profile.wordmark}</TextRoll>
            <span className="text-brand">.</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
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
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <TextRoll>{item.label}</TextRoll>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search (Command K)"
              title="Search (⌘K)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((p) => !p)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:text-brand md:hidden"
            >
              <MenuToggleIcon open={open} />
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            aria-label="Mobile"
            className="fixed inset-0 -z-10 flex flex-col overflow-y-auto bg-background/95 px-6 pb-10 pt-24 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col">
              {links.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ delay: i * 0.05 + 0.08, duration: 0.3, ease: EASE }}
                >
                  <button
                    onClick={() => go(item.href)}
                    className={cn(
                      "flex w-full items-baseline gap-3 border-b border-border py-4 text-left font-grotesk text-3xl font-bold",
                      isActive(item.href) ? "text-brand" : "text-foreground",
                    )}
                  >
                    <span className="mono-label text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.label}
                  </button>
                </motion.div>
              ))}
            </div>
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: links.length * 0.05 + 0.1, duration: 0.3, ease: EASE }}
              className="mt-6 flex items-center gap-3"
            >
              <ThemeToggle />
              <button
                onClick={() => {
                  setOpen(false);
                  setTimeout(openSearch, 120);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-border px-4 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                <Search className="h-4 w-4" /> Search
              </button>
            </motion.div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
