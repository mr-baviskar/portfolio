import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Search } from "lucide-react";
import { navItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";

interface Item {
  label: string;
  href: string;
  kind: string;
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { content } = useContent();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((p) => !p);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("open-command-palette", onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("open-command-palette", onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const pages = navItems.map((n) => ({ ...n, kind: "page" }));
    const projects = content.projects.map((p) => ({ label: p.title, href: "/projects", kind: "project" }));
    const all = [...pages, ...projects];
    const q = query.trim().toLowerCase();
    return q ? all.filter((i) => i.label.toLowerCase().includes(q)) : all;
  }, [query, content.projects]);

  const select = (item: Item) => {
    setOpen(false);
    if (item.href.startsWith("/#")) {
      const id = item.href.split("#")[1];
      navigate("/");
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80);
    } else {
      navigate(item.href);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[200] flex items-start justify-center bg-background/70 p-4 pt-[15vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_70px_-30px_hsl(var(--foreground)/0.5)]"
          >
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sections and projects…"
                className="h-12 w-full bg-transparent font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <kbd className="mono-label rounded border border-border px-1.5 py-1 text-muted-foreground">esc</kbd>
            </div>
            <ul className="max-h-72 overflow-y-auto py-2">
              {items.length === 0 ? (
                <li className="px-4 py-6 text-center font-mono text-xs text-muted-foreground">no results</li>
              ) : (
                items.map((item) => (
                  <li key={`${item.kind}-${item.label}`}>
                    <button
                      onClick={() => select(item)}
                      className="group flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-muted/60"
                    >
                      <span className="text-sm text-foreground transition-colors group-hover:text-brand">
                        {item.label}
                      </span>
                      <span className="mono-label text-muted-foreground">{item.kind}</span>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
