import { useEffect, useMemo, useState } from "react";
import { useContent } from "@/content/ContentProvider";

/** Human labels for the homepage sections that carry an anchor id. */
const LABELS: Record<string, string> = {
  hero: "Home",
  about: "About",
  experience: "Experience",
  tech: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  contact: "Contact",
};

/**
 * Vertical "story" rail pinned to the right edge (wide screens only). Each dot
 * is one homepage section; the dot for whatever section the reader is currently
 * in is enlarged and labelled, and clicking a dot smooth-scrolls to it. Tracked
 * with a passive scroll listener, so it never janks the main thread.
 */
export function SectionRail() {
  const { content } = useContent();
  const sections = useMemo(
    () => content.settings.sectionOrder.filter((s) => s.visible && LABELS[s.id]),
    [content.settings.sectionOrder],
  );
  const ids = useMemo(() => sections.map((s) => s.id), [sections]);
  const [current, setCurrent] = useState<string>(ids[0] ?? "");

  useEffect(() => {
    if (ids.length === 0) return;
    let raf = 0;
    const compute = () => {
      raf = 0;
      const probe = window.innerHeight * 0.42;
      let active = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - probe <= 0) active = id;
        else break;
      }
      setCurrent(active);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ids]);

  if (sections.length === 0) return null;

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
    >
      {sections.map((s) => {
        const isActive = s.id === current;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() =>
              document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            aria-label={`Go to ${LABELS[s.id]}`}
            aria-current={isActive ? "true" : undefined}
            className="group flex items-center gap-2.5"
          >
            <span
              className={`font-mono text-[0.6rem] uppercase tracking-widest transition-all duration-200 ${
                isActive
                  ? "text-foreground opacity-100"
                  : "text-muted-foreground opacity-0 group-hover:opacity-70"
              }`}
            >
              {LABELS[s.id]}
            </span>
            <span
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isActive ? "w-5 bg-foreground" : "w-1.5 bg-foreground/30 group-hover:bg-foreground/60"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
