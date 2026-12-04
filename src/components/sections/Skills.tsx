import { motion } from "framer-motion";
import { useContent } from "@/content/ContentProvider";
import { skillIcon } from "@/components/ui/skillIcons";
import { SectionHeader } from "@/components/ui/SectionHeader";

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
        {content.skills.map((cat, ci) => (
          <motion.div
            key={cat.label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: ci * 0.06, ease: [0.25, 0.1, 0, 1] as const }}
            className="group surface relative flex flex-col overflow-hidden p-5 transition-colors hover:border-brand/40"
          >
            {/* Top accent line */}
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand/10 font-mono text-[0.7rem] font-bold text-brand">
                  {String(ci + 1).padStart(2, "0")}
                </span>
                <p className="font-grotesk text-base font-bold tracking-tight text-foreground">
                  {cat.label}
                </p>
              </div>
              <span className="mono-label text-muted-foreground/60">
                {cat.items.length} item{cat.items.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {cat.items.map((item, i) => {
                const Icon = skillIcon(item.icon);
                return (
                  <motion.span
                    key={`${item.name}-${i}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.1 + i * 0.03 }}
                    className="group/chip inline-flex items-center gap-2 rounded-full border border-border bg-muted/30 py-1.5 pl-2.5 pr-3.5 text-sm font-medium text-foreground/85 transition-all hover:-translate-y-0.5 hover:border-brand hover:bg-brand/5 hover:text-brand"
                  >
                    <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover/chip:text-brand" />
                    {item.name}
                  </motion.span>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
