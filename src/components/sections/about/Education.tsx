import { education } from "@/data/education";

export function Education() {
  return (
    <div>
      <p className="mb-3 font-['Inter'] text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Education
      </p>
      <div className="space-y-3">
        {education.map((e) => (
          <div key={e.institution} className="space-y-1">
            <p className="font-serif text-lg font-bold tracking-tight text-foreground">{e.institution}</p>
            <div className="flex items-center justify-between gap-2">
              <p className="font-['Inter'] text-sm text-muted-foreground">{e.detail}</p>
              <span className="inline-flex shrink-0 items-center rounded-md border border-border bg-muted/70 px-2 py-0.5 font-mono text-sm font-bold tabular-nums text-foreground/80">
                {e.years}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
