import { motion } from "framer-motion";
import { useContent } from "@/content/ContentProvider";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { SectionHeader } from "@/components/ui/SectionHeader";

/** "What I do" — a grid of capability cards with auto-selected icons. */
export function Services() {
  const { content } = useContent();
  if (content.services.length === 0) return null;

  return (
    <section id="services" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <SectionHeader index="03" eyebrow="what i do" title="Services" />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {content.services.map((s, i) => {
          const Icon = serviceIcon(s.title, s.description);
          return (
            <motion.div
              key={`${s.title}-${i}`}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="surface flex flex-col p-6"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-[calc(var(--radius)-4px)] border border-border bg-muted/40 text-brand">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-grotesk text-lg font-bold tracking-tight text-foreground">
                {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              {s.points && s.points.length > 0 ? (
                <ul className="mt-4 space-y-1.5">
                  {s.points.map((p, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-foreground/85">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand" aria-hidden />
                      {p}
                    </li>
                  ))}
                </ul>
              ) : null}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
