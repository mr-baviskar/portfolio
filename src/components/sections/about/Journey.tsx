import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";

export function Journey() {
  const { content } = useContent();
  const journey = content.journey;

  return (
    <div className="flex h-full flex-col">
      <p className="mono-label mb-4 shrink-0 text-muted-foreground">Journey</p>
      <div className="flex flex-1 flex-col justify-between">
        {journey.map((item, i) => {
          const isLast = i === journey.length - 1;
          return (
            <div key={`${item.year}-${i}`} className="flex flex-1 items-stretch gap-3">
              <div className="flex flex-col items-center pt-1">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />
                {!isLast ? <span className="my-1 w-px flex-1 bg-border" /> : null}
              </div>
              <div className={cn("flex-1", isLast ? "pb-1" : "pb-4")}>
                <p className="font-mono text-sm font-bold leading-none text-foreground">
                  {item.year}
                  {item.suffix ? <span className="ml-1.5 font-normal text-brand">{item.suffix}</span> : null}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
