import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { navItems } from "@/data/nav";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ShuffleText } from "@/components/ui/ShuffleText";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

function Hamburger({ open, className }: { open: boolean; className?: string }) {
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
        className="transition-all ease-in-out"
        style={{
          transitionDuration: "500ms",
          strokeDasharray: open ? "20 300" : "12 63",
          strokeDashoffset: open ? "-32.42px" : undefined,
        }}
        d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22L7 22"
      />
      <path d="M7 16 27 16" />
    </svg>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const go = useCallback(
    (href: string) => {
      setMenuOpen(false);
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
    <div
      className={cn(
        "fixed left-0 right-0 top-0 z-50 w-full transition-all duration-300 ease-[cubic-bezier(.4,0,.2,1)]",
        scrolled ? "px-4 pt-3 md:px-8" : "px-0 pt-0",
      )}
    >
      {/* Desktop nav */}
      <nav
        className={cn(
          "mx-auto hidden w-full max-w-5xl items-center justify-between transition-all duration-300 ease-[cubic-bezier(.4,0,.2,1)] md:flex",
          scrolled
            ? "h-[52px] rounded-2xl border border-border/70 bg-background/75 px-5 shadow-[0_12px_30px_rgba(0,0,0,0.06)] backdrop-blur-xl backdrop-saturate-150 dark:shadow-[0_12px_30px_rgba(0,0,0,0.25)]"
            : "h-16 rounded-none border border-transparent bg-transparent px-6 md:px-12",
        )}
      >
        <Link
          to="/"
          className="font-grotesk text-xl font-semibold tracking-tight text-foreground"
          aria-label={`${profile.name} — home`}
        >
          <ShuffleText>{profile.wordmark}</ShuffleText>
        </Link>

        <div className="mr-10 flex items-center gap-8">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search"
            className="inline-flex h-5 w-5 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <Search className="h-[14px] w-[14px]" strokeWidth={2.5} />
          </button>
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => go(item.href)}
              className="text-base font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              <ShuffleText>{item.label}</ShuffleText>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </nav>

      {/* Mobile nav */}
      <motion.div
        className={cn(
          "mx-auto flex flex-col overflow-hidden md:hidden",
          scrolled
            ? "mx-auto max-w-[95%] rounded-2xl border border-border/70 bg-background/80 backdrop-blur-xl"
            : "border border-transparent bg-transparent",
        )}
        animate={{ height: menuOpen ? "100dvh" : scrolled ? 48 : 56 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className={cn("flex shrink-0 items-center justify-between", scrolled ? "h-[48px] px-4" : "h-14 px-6")}>
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="font-grotesk text-lg font-semibold tracking-tight text-foreground"
          >
            <ShuffleText>{profile.wordmark}</ShuffleText>
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="z-[60] flex h-9 w-9 items-center justify-center rounded-full text-foreground"
          >
            <Hamburger open={menuOpen} />
          </button>
        </div>

        <AnimatePresence>
          {menuOpen ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, delay: 0.15 }}
              className="flex flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-6 pt-6"
            >
              {navItems.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 + 0.2, duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                >
                  <button
                    onClick={() => go(item.href)}
                    className="block w-full rounded-xl px-4 py-4 text-left text-[2rem] font-bold text-foreground/70 transition-colors hover:bg-muted/50 hover:text-foreground"
                  >
                    {item.label}
                  </button>
                </motion.div>
              ))}
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setTimeout(openSearch, 100);
                }}
                className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-4 text-lg font-semibold text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
              >
                <Search className="h-5 w-5" /> Search…
              </button>
              <div className="mt-2 px-4">
                <ThemeToggle className="h-10 w-10" />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
