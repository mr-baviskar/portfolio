import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { ExperienceContent } from "@/content/types";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function CompanyCard({ company }: { company: ExperienceContent }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="surface overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between gap-4 p-5 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-secondary font-grotesk text-sm font-bold text-foreground">
            {initials(company.company)}
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 font-grotesk text-lg font-bold tracking-tight text-foreground">
              {company.company}
              {company.current ? (
                <span className="mono-label rounded-full border border-brand/40 bg-brand/10 px-2 py-0.5 text-brand">
                  present
                </span>
              ) : null}
            </p>
            {company.location ? (
              <p className="font-mono text-xs text-muted-foreground">{company.location}</p>
            ) : null}
          </div>
        </div>
        <ChevronDown
          className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-6 border-t border-border p-5">
              {company.positions.map((pos, i) => (
                <div key={`${pos.title}-${i}`} className="relative pl-5">
                  <span className="absolute left-0 top-1.5 h-2 w-2 rounded-full bg-brand" aria-hidden />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="text-base font-semibold text-foreground">{pos.title}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {pos.period}
                      {pos.type ? ` · ${pos.type}` : ""}
                    </p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pos.description}</p>
                  {pos.tags?.length ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {pos.tags.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function Experience() {
  const { content } = useContent();

  return (
    <section id="experience" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <SectionHeader index="02" eyebrow="career" title="Experience" />
      <div className="space-y-4">
        {content.experience.map((c) => (
          <Reveal key={c.id}>
            <CompanyCard company={c} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
