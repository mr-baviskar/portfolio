import { motion } from "framer-motion";
import { useContent } from "@/content/ContentProvider";
import { skillIcon } from "@/components/ui/skillIcons";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Skills() {
  const { content } = useContent();

  return (
    <section id="tech" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <SectionHeader index="04" eyebrow="capabilities" title="Skills & stacks" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {content.skills.map((cat, ci) => (
          <div key={cat.label} className="surface flex flex-col p-5">
            <div className="flex items-center gap-2">
              <span className="mono-label text-brand">{String(ci + 1).padStart(2, "0")}</span>
              <p className="font-grotesk text-base font-bold tracking-tight text-foreground">{cat.label}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {cat.items.map((item, i) => {
                const Icon = skillIcon(item.icon);
                return (
                  <motion.span
                    key={`${item.name}-${i}`}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: i * 0.03 }}
                    className="group inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 py-1.5 pl-2.5 pr-3.5 text-sm font-medium text-foreground/85 transition-colors hover:border-brand hover:text-brand"
                  >
                    <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-brand" />
                    {item.name}
                  </motion.span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
