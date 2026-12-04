import { Award, ExternalLink } from "lucide-react";
import { useContent } from "@/content/ContentProvider";

/** Certifications & credentials. Renders nothing when there are none. */
export function Certifications() {
  const { content } = useContent();
  if (content.certifications.length === 0) return null;

  return (
    <div className="flex h-full flex-col">
      <p className="mono-label mb-4 text-muted-foreground">Certifications</p>
      <ul className="space-y-4">
        {content.certifications.map((c, i) => (
          <li key={`${c.name}-${i}`} className="flex items-start gap-3">
            {c.image ? (
              <img src={c.image} alt="" className="h-9 w-9 shrink-0 rounded object-contain" />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/40 text-brand">
                <Award className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-sm font-medium leading-snug text-foreground">{c.name}</p>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                {[c.issuer, c.year].filter(Boolean).join(" · ")}
              </p>
            </div>
            {c.url ? (
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Verify ${c.name}`}
                className="ml-auto shrink-0 text-muted-foreground transition-colors hover:text-brand"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
