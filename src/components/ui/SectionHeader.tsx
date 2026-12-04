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

/** Clean section header: a small accent label above a large title. */
export function SectionHeader({ index, eyebrow, title, note, className, id }: SectionHeaderProps) {
  return (
    <Reveal className={cn("mb-8 md:mb-10", className)}>
      <div id={id} className="flex items-center gap-2.5">
        {index ? <span className="mono-label text-brand">{index}</span> : null}
        {eyebrow ? <span className="mono-label text-muted-foreground">{eyebrow}</span> : null}
      </div>
      <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-foreground md:text-4xl">{title}</h2>
      {note ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">{note}</p>
      ) : null}
    </Reveal>
  );
}
