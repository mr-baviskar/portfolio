import { useContent } from "@/content/ContentProvider";

export function Education() {
  const { content } = useContent();

  return (
    <div>
      <p className="mono-label mb-3 text-muted-foreground">Education</p>
      <div className="space-y-4">
        {content.education.map((e) => (
          <div key={e.institution} className="space-y-1">
            <p className="font-grotesk text-base font-bold tracking-tight text-foreground">{e.institution}</p>
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{e.detail}</p>
              <span className="inline-flex shrink-0 items-center rounded border border-border bg-muted/70 px-2 py-0.5 font-mono text-xs tabular-nums text-foreground/80">
                {e.years}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
