import { useState } from "react";
import { Briefcase, ChevronsUpDown } from "lucide-react";
import type { ExperienceContent, ExperiencePosition } from "@/content/types";
import { useContent } from "@/content/ContentProvider";
import { InlineText, Prose } from "@/lib/markdown";
import { Reveal } from "@/components/ui/Reveal";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

function LogoMark({ company, logo }: { company: string; logo?: string }) {
  const shell =
    "flex size-[40px] shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-border bg-background shadow-sm";

  if (logo) {
    return (
      <span className={shell}>
        <img
          src={logo}
          alt={`${company} logo`}
          loading="lazy"
          aria-hidden="true"
          className="size-full object-cover"
        />
      </span>
    );
  }

  return (
    <span className={cn(shell, "font-serif text-sm font-bold text-foreground")}>
      {company
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()}
    </span>
  );
}

function PositionItem({ position, isLast }: { position: ExperiencePosition; isLast: boolean }) {
  // Phones start collapsed so the page stays short and the reader opens only the
  // role they care about. Wider screens have room, so they start expanded — same
  // as before. Decided once at mount, then the visitor is in control.
  const [open, setOpen] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia("(min-width: 768px)").matches,
  );
  const hasTags = Boolean(position.tags?.length);
  const hasBody = Boolean(position.description || position.responsibilities?.length);

  return (
    <div className="relative">
      {/* Connector rail: a straight line between positions, or an L-shaped
          elbow that curves into the content on the last one. */}
      {!isLast ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-4 left-[1.125rem] top-9 z-0 w-px -translate-x-1/2 bg-border"
        />
      ) : hasTags ? (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[14px] left-[1.125rem] top-9 z-0 w-5 rounded-bl-lg border-b border-l border-border"
        />
      ) : null}

      <div>
        <Collapsible open={open} onOpenChange={setOpen} disabled={!hasBody}>
          <CollapsibleTrigger
            className={cn(
              "group not-prose relative -m-1 block w-full select-none rounded-lg p-1 text-left transition-colors hover:bg-muted/30",
              !hasBody && "cursor-default",
            )}
          >
            <div className="relative z-10 flex items-start gap-3">
              <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground shadow-sm ring-1 ring-border/50">
                <Briefcase className="h-5 w-5" />
              </span>

              <div className="min-w-0 flex-1">
                <h4 className="text-base font-semibold leading-snug text-foreground">{position.title}</h4>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground md:text-sm">
                  {position.type ? (
                    <>
                      <span>{position.type}</span>
                      <span className="h-3.5 w-px self-center bg-border" aria-hidden />
                    </>
                  ) : null}
                  <span className="tabular-nums">{position.period}</span>
                </div>
              </div>

              {hasBody ? (
                <span className="shrink-0 pt-1 text-muted-foreground/70 transition-colors group-hover:text-foreground">
                  <ChevronsUpDown className="h-4 w-4" />
                </span>
              ) : null}
            </div>
          </CollapsibleTrigger>

          <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
            <div className="pt-2 pl-10 pr-2">
              {position.description ? (
                <Prose
                  source={position.description}
                  className="text-sm leading-relaxed text-foreground/80"
                />
              ) : null}
              {position.responsibilities?.length ? (
                <ul className={cn("space-y-1.5", position.description && "mt-3")}>
                  {position.responsibilities.map((item, ri) => (
                    <li
                      key={ri}
                      className="flex gap-2 text-sm leading-relaxed text-foreground/80"
                    >
                      <span className="select-none text-muted-foreground">•</span>
                      <span>
                        <InlineText text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {hasTags ? (
          <div className="relative mt-2 pl-10 pb-1">
            <ul className="not-prose flex flex-wrap gap-1.5">
              {position.tags!.map((t) => (
                <li key={t} className="flex">
                  <span className="inline-flex items-center rounded-full border border-border/80 bg-muted/40 px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70">
                    {t}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CompanyItem({ company }: { company: ExperienceContent }) {
  return (
    <div className="space-y-4 py-4">
      <div className="not-prose -ml-2 flex flex-col gap-2 md:-ml-0 md:flex-row md:items-center md:gap-4">
        <div className="flex min-w-0 items-center gap-3 md:gap-4">
          <LogoMark company={company.company} logo={company.logo} />
          <h3 className="min-w-0 font-grotesk text-lg font-semibold leading-snug tracking-tight text-foreground md:text-2xl">
            {company.website ? (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-opacity hover:opacity-80"
              >
                {company.company}
              </a>
            ) : (
              company.company
            )}
          </h3>
        </div>
        {company.current || company.location ? (
          <div className="flex items-center gap-2 pl-[52px] md:ml-auto md:shrink-0 md:pl-0">
            {company.current ? (
              <span className="rounded-full border border-border bg-muted/50 px-2 py-0.5 font-mono text-[0.7rem] uppercase tracking-wider text-muted-foreground">
                present
              </span>
            ) : null}
            {company.location ? (
              <span className="font-mono text-xs font-medium tracking-tight text-muted-foreground md:text-sm">
                {company.location}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="space-y-4 pt-1 pl-6 md:pl-9">
        {company.positions.map((pos, i) => (
          <PositionItem key={`${pos.title}-${i}`} position={pos} isLast={i === company.positions.length - 1} />
        ))}
      </div>
    </div>
  );
}

export function Experience() {
  const { content } = useContent();

  return (
    <section id="experience" className="relative w-full scroll-mt-20 py-12">
      <div className="mx-auto w-full max-w-5xl px-6">
        <Reveal className="mb-8">
          <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            What I&apos;m up to
          </p>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Experience
          </h2>
        </Reveal>

        <Reveal delay={0.08} className={cn("w-full text-foreground")}>
          {content.experience.map((c) => (
            <CompanyItem key={c.id} company={c} />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
