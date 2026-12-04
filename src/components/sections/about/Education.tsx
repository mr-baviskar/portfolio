import { useContent } from "@/content/ContentProvider";

export function Education() {
  const { content } = useContent();

  return (
    <div className="flex h-full flex-col">
      <p className="mono-label mb-4 text-muted-foreground">Education</p>
      <div className="space-y-5">
        {content.education.map((e, i) => (
          <div key={`${e.institution}-${i}`} className="space-y-1">
            <p className="font-grotesk text-base font-bold tracking-tight text-foreground">{e.institution}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{e.detail}</p>
              <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-muted/50 px-2.5 py-0.5 font-mono text-xs tabular-nums text-foreground/80">
                {e.years}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
