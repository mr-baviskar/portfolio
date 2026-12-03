import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { navItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { ShuffleText } from "@/components/ui/ShuffleText";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

function Hamburger({ open }: { open: boolean }) {
  return (
    <span className="relative block h-4 w-5" aria-hidden>
      <span
        className="absolute left-0 h-[2px] w-5 bg-current transition-all duration-300"
        style={{ top: open ? 7 : 2, transform: open ? "rotate(45deg)" : "none" }}
      />
      <span
        className="absolute left-0 top-[7px] h-[2px] w-5 bg-current transition-all duration-300"
        style={{ opacity: open ? 0 : 1 }}
      />
      <span
        className="absolute left-0 h-[2px] w-5 bg-current transition-all duration-300"
        style={{ top: open ? 7 : 12, transform: open ? "rotate(-45deg)" : "none" }}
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

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "mx-auto flex items-center justify-between transition-all duration-300",
          scrolled
            ? "mt-2 h-12 max-w-5xl rounded-lg border border-border bg-background/80 px-4 backdrop-blur-xl"
            : "h-16 max-w-6xl border-b border-border/60 px-5 md:px-8",
        )}
      >
        <Link to="/" className="flex items-center gap-2" aria-label={`${content.profile.name} — home`}>
          <span className="h-2 w-2 rounded-full bg-brand animate-pulse-ring" />
          <span className="font-grotesk text-lg font-bold tracking-tight text-foreground">
            <ShuffleText>{content.profile.wordmark}</ShuffleText>
            <span className="text-brand">.</span>
          </span>
          <span className="mono-label hidden text-muted-foreground sm:inline">@cloud</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => go(item.href)}
              className="rounded px-3 py-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            >
              <ShuffleText>{item.label}</ShuffleText>
            </button>
          ))}
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search"
            className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
          >
            <Search className="h-4 w-4" />
          </button>
          <ThemeToggle className="ml-1 h-8 w-8" />
        </nav>

        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="inline-flex h-9 w-9 items-center justify-center rounded text-foreground md:hidden"
        >
          <Hamburger open={open} />
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "100dvh", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-x-0 top-0 -z-10 flex flex-col justify-center gap-1 overflow-hidden bg-background px-6 pt-16 md:hidden"
            aria-label="Mobile"
          >
            {navItems.map((item, i) => (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 + 0.1, duration: 0.3 }}
                onClick={() => go(item.href)}
                className="flex items-baseline gap-3 border-b border-border py-4 text-left font-grotesk text-3xl font-bold text-foreground"
              >
                <span className="mono-label text-brand">{String(i + 1).padStart(2, "0")}</span>
                {item.label}
              </motion.button>
            ))}
            <div className="mt-6 flex items-center gap-3">
              <ThemeToggle />
              <button
                onClick={() => {
                  setOpen(false);
                  setTimeout(openSearch, 120);
                }}
                className="inline-flex h-9 items-center gap-2 rounded border border-border px-3 font-mono text-xs uppercase tracking-wider text-muted-foreground"
              >
                <Search className="h-4 w-4" /> Search
              </button>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
