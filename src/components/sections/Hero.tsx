import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Download } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";

/**
 * Centered hero: a round avatar, the name set large, a short subtitle,
 * primary actions and social links — clean and whitespace-forward, echoing
 * a modern developer-portfolio layout.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const { content } = useContent();
  const { profile } = content;

  const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: reduce ? 0 : 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.25, 0.1, 0, 1] as const },
  });

  const initials = profile.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Distinct tool names drawn from the skills content — a Cloud/DevOps toolchain strip.
  const tools = Array.from(new Set(content.skills.flatMap((c) => c.items.map((i) => i.name))));

  return (
    <section
      id="hero"
      className="relative mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-3xl flex-col items-center justify-center px-6 pb-16 pt-28 text-center"
    >
      <motion.div {...reveal(0)} className="relative">
        <span
          className="absolute -inset-2 rounded-full bg-[radial-gradient(circle,hsl(var(--brand)/0.18),transparent_70%)]"
          aria-hidden
        />
        <span className="surface relative block h-24 w-24 overflow-hidden rounded-full p-0 md:h-28 md:w-28">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={`${profile.name} avatar`}
              width={112}
              height={112}
              loading="eager"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-grotesk text-2xl font-bold text-muted-foreground">
              {initials}
            </span>
          )}
        </span>
        <span
          className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-background bg-brand animate-pulse-ring"
          aria-label="Available"
          title="Open to opportunities"
        />
      </motion.div>

      <motion.p {...reveal(0.06)} className="mono-label mt-6 text-brand">
        {profile.location ? `${profile.location} · ` : ""}
        <span className="text-muted-foreground">open to work</span>
      </motion.p>

      <motion.h1
        {...reveal(0.1)}
        className="mt-3 font-grotesk text-[clamp(2.4rem,8vw,4.5rem)] font-bold leading-[1.04] tracking-tight text-foreground"
      >
        {profile.name}
      </motion.h1>

      <motion.p
        {...reveal(0.16)}
        className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
      >
        <span className="text-foreground">{profile.roles}</span>
        {profile.taglineLine2 ? (
          <>
            <span className="mx-2 text-border">·</span>
            {profile.taglineLine2}
          </>
        ) : null}
      </motion.p>

      <motion.div {...reveal(0.24)} className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/projects"
          className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
        >
          view projects
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <a
          href={profile.resumePath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
        >
          <Download className="h-4 w-4" />
          résumé
        </a>
      </motion.div>

      <motion.div {...reveal(0.32)} className="mt-8">
        <SocialRow className="justify-center" />
      </motion.div>

      {tools.length > 0 ? (
        <motion.div {...reveal(0.4)} className="mt-12 w-full">
          <p className="mono-label mb-3 text-muted-foreground/70">cloud toolchain</p>
          <div className="marquee-mask relative w-full overflow-hidden">
            <div className="animate-marquee flex w-max items-center gap-3">
              {[...tools, ...tools].map((t, i) => (
                <span
                  key={`${t}-${i}`}
                  aria-hidden={i >= tools.length}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card/60 px-3.5 py-1.5 font-mono text-xs text-muted-foreground"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brand/70" />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </section>
  );
}
