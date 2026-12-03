import { cn } from "@/lib/utils";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  note?: string;
  className?: string;
  id?: string;
}

export function SectionHeader({ eyebrow, title, note, className, id }: SectionHeaderProps) {
  return (
    <div id={id} className={cn("mb-8", className)}>
      {eyebrow ? (
        <p className="mb-1 font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {eyebrow}
        </p>
      ) : null}
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          {title}
        </h2>
        {note ? (
          <span className="origin-left -rotate-1 font-handwriting text-xl text-muted-foreground/70 md:text-2xl">
            {note}
          </span>
        ) : null}
      </div>
    </div>
  );
}
