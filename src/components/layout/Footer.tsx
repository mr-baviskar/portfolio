import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Mail,
  MapPin,
} from "lucide-react";
import { navItems, secondaryNavItems } from "@/data/nav";
import { useContent } from "@/content/ContentProvider";
import { socialIcon } from "@/components/ui/socialIcon";

export function Footer() {
  const { content } = useContent();
  const { profile, footer: footerContent, contact } = content;
  const year = new Date().getFullYear();

  const allLinks = [...navItems, ...secondaryNavItems];
  const email = profile.email || contact.email;

  const scrollToTop = () =>
    window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative z-10 overflow-hidden border-t border-border bg-card/40">
      {/* Top accent gradient line */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-hsl(var(--brand)/0.6) to-transparent"
        aria-hidden
      />

      {/* Soft brand glow */}
      <div
        className="pointer-events-none absolute -bottom-24 left-1/2 h-48 w-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,hsl(var(--brand)/0.10),transparent_70%)] blur-2xl"
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        {/* Connect CTA strip */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0, 1] as const }}
          className="surface mb-14 flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center"
        >
          <div>
            <p className="mono-label text-brand">let's build something</p>
            <h2 className="mt-2 font-grotesk text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              Available for cloud &amp; DevOps work
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {footerContent.note}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={email ? `mailto:${email}` : "/contact"}
              className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-transform hover:-translate-y-0.5 hover:opacity-90"
            >
              <Mail className="h-4 w-4" />
              get in touch
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
            >
              view work
            </Link>
          </div>
        </motion.div>

        {/* Main grid */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.25, 0.1, 0, 1] as const }}
          className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr_1fr]"
        >
          {/* Brand + contact */}
          <div>
            <Link to="/" className="font-grotesk text-xl font-bold tracking-tight text-foreground">
              {profile.wordmark}
              <span className="text-brand">.</span>
            </Link>
            <p className="mt-1 text-sm text-foreground/80">{profile.roles}</p>

            <div className="mt-5 flex flex-col gap-2.5 text-sm text-muted-foreground">
              {profile.location ? (
                <span className="inline-flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-background text-brand">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  {profile.location}
                </span>
              ) : null}
              {email ? (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex w-fit items-center gap-2.5 transition-colors hover:text-brand"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-background text-brand">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  {email}
                </a>
              ) : null}
            </div>

            {/* Social icons with labels */}
            <div className="mt-6 flex flex-wrap gap-2">
              {profile.socials.map((s, i) => {
                const Icon = socialIcon(s.href, s.label);
                return (
                  <a
                    key={`${s.label}-${s.href}-${i}`}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="group inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-brand hover:text-brand"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{s.label}</span>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Explore */}
          <div>
            <p className="mono-label text-muted-foreground">explore</p>
            <nav className="mt-4 flex flex-col gap-1.5" aria-label="Footer">
              {allLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.href.startsWith("/#") ? "/" : item.href}
                  className="group inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="h-px w-3 bg-border transition-all group-hover:w-5 group-hover:bg-brand" />
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Status / admin */}
          <div>
            <p className="mono-label text-muted-foreground">status</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-foreground">
              <span className="h-2 w-2 rounded-full bg-brand animate-pulse-ring" />
              all systems operational
            </p>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Open to cloud &amp; DevOps opportunities
            </p>

            <div className="mt-6 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={scrollToTop}
                className="group inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Back to top"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border transition-colors group-hover:border-brand group-hover:text-brand">
                  <ArrowUp className="h-3.5 w-3.5" />
                </span>
                back to top
              </button>

              <Link
                to="/admin"
                className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
              >
                admin →
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Bottom bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row"
        >
          <p className="font-mono text-xs text-muted-foreground">
            © {year} {profile.name}. All rights reserved.
          </p>
          <p className="mono-label text-muted-foreground/60">
            designed &amp; built by {profile.wordmark}
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
