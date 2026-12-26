import { motion } from "framer-motion";
import { useContent } from "@/content/ContentProvider";
import { skillIcon } from "@/components/ui/skillIcons";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Skills — mirrors the reference's "Skills & stacks." block: a serif heading
 * with a handwritten aside, then each focus area as an uppercase label above an
 * auto-wrapping row of pills. Pills invert to ink on hover.
 */
export function TechCarousel() {
  const { content } = useContent();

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

        <div className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
          {content.skills.map((group) => (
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
      </div>
    </section>
  );
}
