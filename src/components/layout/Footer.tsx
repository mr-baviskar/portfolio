import { Link } from "react-router-dom";
import { navItems } from "@/data/nav";
import { profile } from "@/data/profile";
import { SocialRow } from "@/components/ui/SocialRow";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative z-10 border-t border-border px-6 py-12">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
        <div>
          <p className="font-grotesk text-lg font-semibold tracking-tight">{profile.wordmark}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {profile.taglineLine1} · {profile.taglineLine2}
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {navItems.map((item) => (
            <Link
              key={item.label}
              to={item.href.startsWith("/#") ? "/" : item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <SocialRow />
      </div>
      <p className="mx-auto mt-8 max-w-5xl text-xs text-muted-foreground">
        © {year} {profile.name}. All rights reserved.
      </p>
    </footer>
  );
}
