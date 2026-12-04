import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { GithubIcon, LinkedinIcon } from "@/components/ui/icons";

const iconFor = (label: string) => {
  switch (label.toLowerCase()) {
    case "github":
      return GithubIcon;
    case "linkedin":
      return LinkedinIcon;
    default:
      return null;
  }
};

export function SocialRow({ className }: { className?: string }) {
  const { content } = useContent();
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {content.profile.socials.map((s) => {
        const Icon = iconFor(s.label);
        return (
          <a
            key={label_key(s.label, s.href)}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            title={s.label}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-brand hover:text-brand"
          >
            {Icon ? <Icon className="h-4 w-4" /> : <span className="font-mono text-[10px] uppercase">{s.label.slice(0, 2)}</span>}
          </a>
        );
      })}
    </div>
  );
}

function label_key(label: string, href: string) {
  return `${label}-${href}`;
}
