import { motion } from "framer-motion";
import { useContent } from "@/content/ContentProvider";
import { skillIcon } from "@/components/ui/skillIcons";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function Skills() {
  const { content } = useContent();

  return (
    <section id="tech" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-20">
      <SectionHeader index="03" eyebrow="capabilities" title="Skills & stacks" />

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
        {content.skills.map((cat, ci) => (
          <div key={cat.label}>
            <div className="mb-3 flex items-center gap-2">
              <span className="mono-label text-brand">{String(ci + 1).padStart(2, "0")}</span>
              <p className="mono-label text-muted-foreground">{cat.label}</p>
              <span className="h-px flex-1 bg-border" />
            </div>
            <div className="flex flex-wrap gap-2">
              {cat.items.map((item, i) => {
                const Icon = skillIcon(item.icon);
                return (
                  <motion.span
                    key={`${item.name}-${i}`}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.35, delay: i * 0.03 }}
                    className="group inline-flex items-center gap-2 rounded-md border border-border bg-card py-2 pl-3 pr-3.5 text-sm font-medium text-foreground/85 transition-colors hover:border-brand hover:text-brand"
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
