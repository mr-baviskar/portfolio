import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { navItems, secondaryNavItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";

export function Footer() {
  const { content } = useContent();
  const { profile, footer: footerContent, contact } = content;
  const year = new Date().getFullYear();

  const allLinks = [...navItems, ...secondaryNavItems];

  return (
    <footer className="relative z-10 overflow-hidden border-t border-border bg-card/40">
      {/* Top accent gradient line */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hsl(var(--brand)/0.6) to-transparent"
        aria-hidden
      />
      <div className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,hsl(var(--brand)/0.10),transparent_70%)] blur-2xl" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-6 py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0, 1] as const }}
          className="grid grid-cols-1 gap-10 md:grid-cols-[1.6fr_1fr_1fr]"
        >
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
              {profile.email || contact.email ? (
                <a
                  href={`mailto:${profile.email || contact.email}`}
                  className="inline-flex w-fit items-center gap-2 transition-colors hover:text-brand"
                >
                  <Mail className="h-4 w-4 text-brand" />
                  {profile.email || contact.email}
                </a>
              ) : null}
            </div>

            <SocialRow className="mt-5" />
          </div>

          {/* Navigation */}
          <div>
            <p className="mono-label text-muted-foreground">navigate</p>
            <nav className="mt-4 flex flex-col gap-2" aria-label="Footer">
              {allLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.href.startsWith("/#") ? "/" : item.href}
                  className="group inline-flex w-fit items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                  <ArrowUpRight className="h-3 w-3 text-brand opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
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
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row"
        >
          <p className="font-mono text-xs text-muted-foreground">
            © {year} {profile.name}. All rights reserved.
          </p>
          <p className="mono-label text-muted-foreground/60">
            built with react · vite · tailwind
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
