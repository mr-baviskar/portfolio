import { motion } from "framer-motion";
import { skillCategories } from "@/data/skills";
import { Reveal } from "@/components/ui/Reveal";

export function Skills() {
  return (
    <section id="tech" className="relative mb-4 px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <div className="mb-8 flex flex-wrap items-baseline gap-3">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Skills &amp; stacks.
            </h2>
            <span className="origin-left -rotate-1 font-handwriting text-xl text-muted-foreground/70 md:text-2xl">
              stuff i work with
            </span>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
          {skillCategories.map((cat) => (
            <div key={cat.label}>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {cat.label}
              </p>
              <div className="flex flex-wrap gap-2">
                {cat.items.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.span
                      key={item.name}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.35, delay: i * 0.03 }}
                      className="group inline-flex items-center gap-2.5 rounded-full border border-foreground/10 bg-secondary/60 py-2 pl-3 pr-4 text-sm font-medium text-foreground/80 transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:text-background"
                    >
                      <Icon className="h-4 w-4 text-foreground/60 transition-colors duration-200 group-hover:text-background" />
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
