import { journey } from "@/data/journey";
import { cn } from "@/lib/utils";

function TimelineItem({
  year,
  suffix,
  description,
  isFirst,
  isLast,
}: {
  year: string;
  suffix?: string;
  description: string;
  isFirst: boolean;
  isLast: boolean;
}) {
  return (
    <div className="flex flex-1 items-stretch gap-3">
      <div className="flex flex-col items-center pt-1">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-foreground/70" />
        {!isLast ? <span className="my-1 w-px flex-1 bg-foreground/40" /> : null}
      </div>
      <div className={cn("flex-1", isFirst ? "pb-1" : "pb-4")}>
        <div className="flex h-4 items-center">
          <p className="font-['Inter'] text-sm font-bold leading-none text-foreground">
            {year}
            {suffix ? (
              <span className="ml-1.5 font-serif text-sm font-medium italic text-muted-foreground/80">
                {suffix}
              </span>
            ) : null}
          </p>
        </div>
        <p className="mt-1.5 font-['Inter'] text-sm leading-relaxed text-foreground/80">{description}</p>
      </div>
    </div>
  );
}

export function Journey() {
  return (
    <div className="flex h-full flex-col">
      <p className="mb-4 shrink-0 font-['Inter'] text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Journey
      </p>
      <div className="flex flex-1 flex-col justify-between">
        {journey.map((item, i) => (
          <TimelineItem
            key={item.year}
            year={item.year}
            suffix={item.suffix}
            description={item.description}
            isFirst={i === 0}
            isLast={i === journey.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
