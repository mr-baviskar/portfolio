import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

interface SectionHeaderProps {
  /** Telemetry index, e.g. "02". */
  index?: string;
  eyebrow?: string;
  title: string;
  note?: string;
  className?: string;
  id?: string;
}

/** Numbered console section header with a rule line. */
export function SectionHeader({ index, eyebrow, title, note, className, id }: SectionHeaderProps) {
  return (
    <Reveal className={cn("mb-8", className)}>
      <div id={id} className="flex items-center gap-3">
        {index ? <span className="mono-label text-brand">{index}</span> : null}
        <span className="h-px flex-1 bg-border" />
        {eyebrow ? <span className="mono-label text-muted-foreground">{eyebrow}</span> : null}
      </div>
      <h2 className="mt-3 font-grotesk text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        {title}
      </h2>
      {note ? <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{note}</p> : null}
    </Reveal>
  );
}
