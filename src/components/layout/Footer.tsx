import { Link } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { navItems, secondaryNavItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";

export function Footer() {
  const { content } = useContent();
  const { profile, footer: footerContent } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-border bg-card/40">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.6fr_1fr_1fr]">
          {/* Brand / identity */}
          <div>
            <p className="font-grotesk text-xl font-bold tracking-tight text-foreground">
              {profile.wordmark}
              <span className="text-brand">.</span>
            </p>
            <p className="mt-1 text-sm text-foreground/80">{profile.roles}</p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {footerContent.note}
            </p>

            <div className="mt-5 flex flex-col gap-2 text-sm text-muted-foreground">
              {profile.location ? (
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand" />
                  {profile.location}
                </span>
              ) : null}
              {(profile.email || content.contact.email) ? (
                <a
                  href={`mailto:${profile.email || content.contact.email}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-brand"
                >
                  <Mail className="h-4 w-4 text-brand" />
                  {profile.email || content.contact.email}
                </a>
              ) : null}
            </div>

            <SocialRow className="mt-5" />
          </div>

          {/* Navigation */}
          <div>
            <p className="mono-label text-muted-foreground">navigate</p>
            <nav className="mt-4 flex flex-col gap-2" aria-label="Footer">
              {[...navItems, ...secondaryNavItems].map((item) => (
                <Link
                  key={item.label}
                  to={item.href.startsWith("/#") ? "/" : item.href}
                  className="group inline-flex w-fit items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                  <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Status */}
          <div>
            <p className="mono-label text-muted-foreground">status</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-foreground">
              <span className="h-2 w-2 rounded-full bg-brand animate-pulse-ring" />
              all systems operational
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Open to cloud &amp; DevOps opportunities
            </p>
            <Link
              to="/admin"
              className="mt-5 inline-block font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
            >
              admin →
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row">
          <p className="font-mono text-xs text-muted-foreground">
            © {year} {profile.name}. All rights reserved.
          </p>
          <p className="mono-label text-muted-foreground/60">
            built with react, vite &amp; tailwind
          </p>
        </div>
      </div>
    </footer>
  );
}
