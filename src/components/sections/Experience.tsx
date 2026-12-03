import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { experience } from "@/data/experience";
import { cn } from "@/lib/utils";
import { Tag } from "@/components/ui/Tag";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

function CompanyCard({ company }: { company: (typeof experience)[number] }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between gap-4 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-secondary font-grotesk text-base font-bold">
            {company.company
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div>
            <p className="flex items-center gap-2 font-serif text-lg font-bold tracking-tight text-foreground">
              {company.company}
              {company.current ? (
                <span className="rounded-full bg-[hsl(153_46%_49%)]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[hsl(153_46%_35%)] dark:text-[hsl(153_46%_60%)]">
                  Current
                </span>
              ) : null}
            </p>
            {company.location ? (
              <p className="text-sm text-muted-foreground">{company.location}</p>
            ) : null}
          </div>
        </div>
        <ChevronDown className={cn("h-5 w-5 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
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
            <div className="mt-5 space-y-5 border-t border-border pt-5">
              {company.positions.map((pos) => (
                <div key={pos.title}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="font-['Inter'] text-base font-semibold text-foreground">{pos.title}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      {pos.period} · {pos.type}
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
  return (
    <section id="experience" className="relative w-full py-16 md:py-20">
      <div className="mx-auto w-full max-w-5xl px-6">
        <Reveal>
          <SectionHeader eyebrow="What I'm up to" title="Experience" />
        </Reveal>
        <div className="space-y-4">
          {experience.map((c) => (
            <Reveal key={c.id}>
              <CompanyCard company={c} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
