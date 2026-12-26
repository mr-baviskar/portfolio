import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { GalleryItem } from "@/content/types";
import { Prose } from "@/lib/markdown";
import { mediaViewerHref } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Round icon button used by the lightbox controls. */
function NavButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="tap-target inline-flex items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15"
    >
      {children}
    </button>
  );
}

interface ProjectGalleryProps {
  shots: GalleryItem[];
  projectTitle: string;
}

/**
 * Project gallery: a responsive grid of screenshot cards. Selecting a shot
 * opens a full-screen lightbox — portalled to <body> so an animated page
 * ancestor can never trap the fixed overlay — showing the full image beside an
 * info panel (index, title, description, tags, original link). Arrow keys,
 * Escape and a scroll lock keep it usable from the keyboard.
 */
export function ProjectGallery({ shots, projectTitle }: ProjectGalleryProps) {
  const reduce = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (dir: 1 | -1) =>
      setOpenIndex((i) => (i === null ? i : (i + dir + shots.length) % shots.length)),
    [shots.length],
  );

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [openIndex, close, step]);

  if (!shots.length) return null;

  const active = openIndex === null ? null : shots[openIndex];

  return (
    <>
      {/* Mobile: a horizontal snap-scroller so the page never grows tall; sm+: a grid. */}
      <div className="-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:snap-none sm:overflow-visible sm:px-0 sm:pb-0">
        {shots.map((shot, i) => (
          <motion.button
            key={`${shot.src}-${i}`}
            type="button"
            onClick={() => setOpenIndex(i)}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : (i % 2) * 0.08, ease: EASE }}
            className="surface group relative block w-[80%] shrink-0 snap-start overflow-hidden text-left transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_hsl(var(--foreground)/0.45)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15 sm:w-auto sm:shrink"
            aria-label={`Open ${shot.title || `screenshot ${i + 1}`}`}
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-secondary/40">
              <img
                src={shot.src}
                alt={shot.title || `${projectTitle} screenshot ${i + 1}`}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </div>

            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background via-background/70 to-transparent"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/80 text-foreground opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              <Maximize2 className="h-4 w-4" />
            </span>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
              <span className="mono-label text-brand">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-1 truncate font-grotesk text-sm font-semibold text-foreground">
                {shot.title || `${projectTitle} — shot ${i + 1}`}
              </p>
            </div>
          </motion.button>
        ))}
      </div>

      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {active ? (
                <motion.div
                  key="gallery-lightbox"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  onClick={close}
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${projectTitle} gallery`}
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 backdrop-blur-md sm:p-6"
                >
                  <motion.div
                    initial={reduce ? false : { opacity: 0, scale: 0.96, y: 14 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
                    transition={{ duration: 0.28, ease: EASE }}
                    onClick={(e) => e.stopPropagation()}
                    className="surface relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden shadow-[0_30px_90px_-40px_hsl(var(--foreground)/0.6)] lg:max-h-[86vh] lg:flex-row"
                  >
                    <div className="flex shrink-0 items-center justify-center bg-secondary/40 p-3 lg:min-w-0 lg:flex-1 lg:p-5">
                      <img
                        src={active.src}
                        alt={active.title || `${projectTitle} screenshot`}
                        className="max-h-[45vh] w-auto max-w-full rounded-lg object-contain lg:max-h-[74vh]"
                      />
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto border-t border-border p-5 lg:w-[22rem] lg:flex-none lg:border-l lg:border-t-0 lg:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span className="mono-label text-brand">
                          {String((openIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                          {String(shots.length).padStart(2, "0")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {shots.length > 1 ? (
                            <>
                              <NavButton label="Previous screenshot" onClick={() => step(-1)}>
                                <ChevronLeft className="h-4 w-4" />
                              </NavButton>
                              <NavButton label="Next screenshot" onClick={() => step(1)}>
                                <ChevronRight className="h-4 w-4" />
                              </NavButton>
                            </>
                          ) : null}
                          <NavButton label="Close gallery" onClick={close}>
                            <X className="h-4 w-4" />
                          </NavButton>
                        </div>
                      </div>

                      {active.title ? (
                        <h3 className="mt-5 font-grotesk text-xl font-bold tracking-tight text-foreground">
                          {active.title}
                        </h3>
                      ) : null}
                      {active.description ? (
                        <Prose
                          source={active.description}
                          className="mt-3 text-sm leading-relaxed text-muted-foreground"
                        />
                      ) : null}
                      {active.tags?.length ? (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {active.tags.map((t) => (
                            <Tag key={t}>{t}</Tag>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-auto pt-6">
                        <a
                          href={mediaViewerHref(active.src)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
                        >
                          open original <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
