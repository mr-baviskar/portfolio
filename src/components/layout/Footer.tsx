import { Link } from "react-router-dom";
import { navItems, secondaryNavItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";

export function Footer() {
  const { content } = useContent();
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-border bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-14 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <p className="font-grotesk text-lg font-bold tracking-tight">
            {content.profile.wordmark}
            <span className="text-brand">.</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{content.footer.note}</p>
          <SocialRow className="mt-4" />
        </div>

        <nav className="flex flex-col gap-2" aria-label="Footer">
          {[...navItems, ...secondaryNavItems].map((item) => (
            <Link
              key={item.label}
              to={item.href.startsWith("/#") ? "/" : item.href}
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="font-mono text-xs text-muted-foreground">
          <p className="mono-label text-muted-foreground/70">status</p>
          <p className="mt-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand" /> all systems operational
          </p>
          <Link to="/admin" className="mt-3 inline-block transition-colors hover:text-foreground">
            admin →
          </Link>
        </div>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-6 py-4 font-mono text-xs text-muted-foreground">
          © {year} {content.profile.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
