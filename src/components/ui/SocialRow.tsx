import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { socialIcon } from "@/components/ui/socialIcon";

export function SocialRow({ className }: { className?: string }) {
  const { content } = useContent();
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {content.profile.socials.map((s, i) => {
        const Icon = socialIcon(s.href, s.label);
        return (
          <a
            key={`${s.label}-${s.href}-${i}`}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            title={s.label}
            className="tap-target inline-flex items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <Icon className="h-4 w-4" />
          </a>
        );
      })}
    </div>
  );
}
