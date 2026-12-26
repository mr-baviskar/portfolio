import { cn } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";

interface SectionHeaderProps {
  /** Optional index label, e.g. "02". */
  index?: string;
  eyebrow?: string;
  title: string;
  note?: string;
  className?: string;
  id?: string;
}

/**
 * Section header — a monospace eyebrow (with an optional index) above a serif
 * section title, matching the reference's heading rhythm.
 */
export function SectionHeader({ index, eyebrow, title, note, className, id }: SectionHeaderProps) {
  return (
    <Reveal className={cn("mb-8 md:mb-10", className)}>
      <div id={id} className="flex items-center gap-2.5">
        {index ? <span className="font-mono text-xs font-semibold tracking-widest text-muted-foreground">{index}</span> : null}
        {eyebrow ? <span className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">{eyebrow}</span> : null}
      </div>
      <h2 className="mt-2.5 font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">{title}</h2>
      {note ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{note}</p>
      ) : null}
    </Reveal>
  );
}
