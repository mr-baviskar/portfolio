import { useCallback, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useContent } from "@/content/ContentProvider";
import { skillIcon } from "@/components/ui/skillIcons";
import { SectionHeader } from "@/components/ui/SectionHeader";

/**
 * Skills & stacks.
 *
 * Each category is a card with:
 *  - a cursor-proximity glow ring (masked radial gradient on the 1px border)
 *  - a representative icon derived from the category's first skill
 *  - a left accent bar that brightens on hover
 *  - an animated numbered badge and skill chips
 */
export function Skills() {
  const { content } = useContent();

  return (
    <section id="tech" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <SectionHeader
        index="04"
        eyebrow="capabilities"
        title="Skills & stacks"
        note="The tools and platforms I work with day to day — grouped by focus area."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {content.skills.map((cat, ci) => {
          const CategoryIcon = skillIcon(cat.items[0]?.icon);
          return <SkillCard key={cat.label} cat={cat} ci={ci} CategoryIcon={CategoryIcon} />;
        })}
      </div>
    </section>
  );
}

function SkillCard({
  cat,
  ci,
  CategoryIcon,
}: {
  cat: { label: string; items: { name: string; icon: string }[] };
  ci: number;
  CategoryIcon: ReturnType<typeof skillIcon>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  }, []);

  const onLeave = useCallback(() => setPos((p) => ({ ...p, active: false })), []);

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: ci * 0.06, ease: [0.25, 0.1, 0, 1] as const }}
      className="group surface relative flex flex-col overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1"
    >
      {/* Cursor-proximity glow ring */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[var(--radius)] transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          padding: 1,
          background: `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, hsl(var(--glow-color) / 0.7), transparent 60%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />

      {/* Left accent bar */}
      <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-brand/0 via-brand/60 to-brand/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand ring-1 ring-inset ring-brand/20">
            <CategoryIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="flex flex-col">
            <span className="mono-label text-brand/80">{String(ci + 1).padStart(2, "0")}</span>
            <p className="font-grotesk text-base font-bold tracking-tight text-foreground">
              {cat.label}
            </p>
          </div>
        </div>
        <span className="mono-label mt-1.5 text-muted-foreground/60">
          {cat.items.length} item{cat.items.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="relative z-10 mt-4 flex flex-wrap gap-2">
        {cat.items.map((item, i) => {
          const Icon = skillIcon(item.icon);
          return (
            <motion.span
              key={`${item.name}-${i}`}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: 0.1 + i * 0.03 }}
              className="group/chip inline-flex items-center gap-2 rounded-full border border-border bg-muted/30 py-1.5 pl-2.5 pr-3.5 text-sm font-medium text-foreground/85 transition-all hover:-translate-y-0.5 hover:border-brand hover:bg-brand/10 hover:text-brand"
            >
              <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover/chip:text-brand" />
              {item.name}
            </motion.span>
          );
        })}
      </div>
    </motion.div>
  );
}
