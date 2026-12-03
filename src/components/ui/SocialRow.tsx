import { profile } from "@/data/profile";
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
  return (
    <div className={cn("flex items-center gap-5", className)}>
      {profile.socials.map((s) => {
        const Icon = iconFor(s.label);
        return (
          <div key={s.label} className="group relative">
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="text-muted-foreground transition-colors duration-200 hover:text-foreground"
            >
              {Icon ? <Icon className="h-5 w-5" /> : <span className="text-sm">{s.label}</span>}
            </a>
            <span
              role="tooltip"
              className="pointer-events-none invisible absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-background/80 px-3 py-1.5 text-sm font-medium text-foreground opacity-0 shadow-md backdrop-blur-md transition-[opacity,visibility] duration-100 group-hover:visible group-hover:opacity-100"
            >
              {s.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
