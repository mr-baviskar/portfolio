import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";

/**
 * Console-style hero: a terminal prompt line, the operator name set large,
 * a short status readout, primary actions, and an "operator card" panel.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const { content } = useContent();
  const { profile } = content;
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.25, 0.1, 0, 1] as const },
  });

  return (
    <section
      id="hero"
      className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-6xl flex-col justify-center px-6 pb-16 pt-28"
    >
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.15fr_0.85fr] md:items-center md:gap-12">
        <div className="min-w-0">
          <motion.p
            {...reveal(0)}
            className="flex items-center gap-2 font-mono text-xs text-muted-foreground"
          >
            <span className="text-foreground">yash@cloud</span>
            <span className="text-brand">:~$</span>
            <span>whoami</span>
            <span className="animate-cursor text-brand">_</span>
          </motion.p>

          <motion.div {...reveal(0.05)} className="mt-6">
            <h1 className="font-grotesk text-[clamp(2.6rem,9vw,5.25rem)] font-bold leading-[1.02] tracking-tight text-foreground">
              <span className="block">{first}</span>
              <span className="relative inline-block">
                {last}
                <span
                  className="ml-2 inline-block h-2.5 w-2.5 translate-y-[-0.15em] rounded-full bg-brand align-middle"
                  aria-hidden
                />
              </span>
            </h1>
          </motion.div>

          <motion.p
            {...reveal(0.12)}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            <span className="text-foreground">{profile.roles}</span>
            <span className="mx-2 text-border">/</span>
            {profile.taglineLine2}
          </motion.p>

          <motion.div {...reveal(0.2)} className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/projects"
              className="group inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
            >
              view projects
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href={profile.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
            >
              <Download className="h-4 w-4" />
              résumé
            </a>
          </motion.div>

          <motion.div {...reveal(0.28)} className="mt-8">
            <SocialRow />
          </motion.div>
        </div>

        <motion.div
          {...reveal(0.18)}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="relative overflow-hidden rounded-lg border border-border bg-card">
            {/* window bar */}
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" />
              <span className="h-2.5 w-2.5 rounded-full bg-brand/70" />
              <span className="mono-label ml-2 text-muted-foreground">operator</span>
            </div>
            <div className="flex items-center gap-4 p-5">
              <img
                src={profile.avatar}
                alt={`${profile.name} avatar`}
                width={88}
                height={88}
                loading="eager"
                className="h-20 w-20 shrink-0 rounded-md border border-border object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-grotesk text-lg font-bold tracking-tight text-foreground">
                  {profile.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-brand">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-ring" />
                  online
                </p>
              </div>
            </div>
            <dl className="border-t border-border font-mono text-xs">
              <div className="flex items-center justify-between border-b border-border/60 px-5 py-2.5">
                <dt className="mono-label text-muted-foreground">role</dt>
                <dd className="text-right text-foreground/90">{profile.roles}</dd>
              </div>
              {profile.location ? (
                <div className="flex items-center justify-between border-b border-border/60 px-5 py-2.5">
                  <dt className="mono-label text-muted-foreground">region</dt>
                  <dd className="text-right text-foreground/90">{profile.location}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between px-5 py-2.5">
                <dt className="mono-label text-muted-foreground">focus</dt>
                <dd className="text-right text-foreground/90">aws · devops</dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
