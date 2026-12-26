import { useContent } from "@/content/ContentProvider";
import { Prose } from "@/lib/markdown";
import { cn } from "@/lib/utils";

/**
 * Journey — a vertical, dotted timeline in the tall About card. The newest
 * entry gets a solid ink dot; earlier entries get hollow dots, matching the
 * reference's "Journey" rail.
 */
export function Journey() {
  const { content } = useContent();
  const journey = content.journey;

  return (
    <div className="flex h-full flex-col">
      <p className="mb-4 shrink-0 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Journey
      </p>
      <div className="flex flex-1 flex-col justify-between">
        {journey.map((item, i) => {
          const isFirst = i === 0;
          const isLast = i === journey.length - 1;
          return (
            <div key={`${item.year}-${i}`} className="flex flex-1 items-stretch gap-3">
              <div className="flex flex-col items-center">
                <div className="flex h-4 shrink-0 items-center justify-center">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 rounded-full",
                      isFirst
                        ? "bg-foreground ring-4 ring-card"
                        : "border-[1.5px] border-muted-foreground/50 bg-card",
                    )}
                  />
                </div>
                {!isLast ? (
                  <span className="my-1 w-0 flex-1 border-l-2 border-dotted border-muted-foreground/40" />
                ) : null}
              </div>
              <div className={cn("flex-1", isLast ? "pb-1" : "pb-4")}>
                <div className="flex h-4 items-center">
                  <p className="text-sm font-bold leading-none text-foreground">
                    {item.year}
                    {item.suffix ? (
                      <span className="ml-1.5 font-serif text-sm font-medium italic text-muted-foreground/80">
                        {item.suffix}
                      </span>
                    ) : null}
                  </p>
                </div>
                <Prose
                  source={item.description}
                  className="mt-1.5 text-sm leading-relaxed text-foreground/80"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
