import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { skillIcon } from "@/components/ui/skillIcons";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Skills — mirrors the reference's "Skills & stacks." block: a serif heading
 * with a handwritten aside, then each focus area as an uppercase label above an
 * auto-wrapping row of pills. Pills invert to ink on hover. When `searchable`
 * is set (the dedicated Skills page), a search field filters pills live and
 * hides any group left empty.
 */
export function TechCarousel({ searchable = false }: { searchable?: boolean }) {
  const { content } = useContent();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const groups = useMemo(() => {
    if (!q) return content.skills;
    return content.skills
      .map((g) => ({ ...g, items: g.items.filter((it) => it.name.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [content.skills, q]);

  return (
    <section id="tech" className="relative w-full scroll-mt-20 py-12">
      <div className="mx-auto w-full max-w-5xl px-6">
        <Reveal className="mb-8 flex flex-wrap items-baseline gap-3">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Skills &amp; stacks.
          </h2>
          <span className="font-hand origin-left -rotate-1 text-xl text-muted-foreground/70 md:text-2xl">
            stuff i work with
          </span>
        </Reveal>

        {searchable ? (
          <div className="relative mb-8 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter skills…"
              aria-label="Filter skills"
              className="emboss-inset w-full rounded-xl border border-border/70 bg-secondary/50 py-2.5 pl-9 pr-3 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground/70 focus:ring-1 focus:ring-ring"
            />
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {group.items.map((item, i) => {
                  const Icon = skillIcon(item.icon);
                  return (
                    <motion.span
                      key={`${item.name}-${i}`}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: i * 0.03 }}
                      className="skill-pill group text-sm font-medium text-foreground/80"
                    >
                      <span className="text-lg text-foreground/60 transition-colors duration-200 group-hover:text-background">
                        <Icon className="h-[1em] w-[1em]" />
                      </span>
                      {item.name}
                    </motion.span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {searchable && groups.length === 0 ? (
          <p className="mono-label py-8 text-muted-foreground">no skills match “{query}”.</p>
        ) : null}
      </div>
    </section>
  );
}
