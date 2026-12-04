import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Download, Github, Linkedin } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";

/** Small fade-in used for the name words. */
const wordVariants = {
  hidden: { opacity: 0, y: 14 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 + i * 0.08, duration: 0.6, ease: [0.25, 0.1, 0, 1] as const },
  }),
};

export function Hero() {
  const reduce = useReducedMotion();
  const { content } = useContent();
  const { profile } = content;

  // Descriptors that rotate under the name — derived from roles and skill
  // categories so the hero stays in sync with the editable profile.
  const descriptors = [
    profile.roles,
    ...content.skills.map((c) => c.label),
  ].filter((s, i, a) => s.trim() && a.indexOf(s) === i);

  const [descIndex, setDescIndex] = useState(0);
  useEffect(() => {
    if (reduce || descriptors.length <= 1) return;
    const id = setInterval(() => setDescIndex((i) => (i + 1) % descriptors.length), 2800);
    return () => clearInterval(id);
  }, [reduce, descriptors.length]);

  const nameWords = profile.name.split(" ");

  const projectCount = content.projects.length;
  const years = (() => {
    const starts = content.journey
      .map((j) => Number(j.year.toString().split(/[^0-9]/)[0]))
      .filter((n) => Number.isFinite(n) && n > 1900 && n <= 2100);
    if (starts.length === 0) return null;
    return Math.max(1, new Date().getFullYear() - Math.min(...starts));
  })();

  const scrollToNext = () => {
    const next = document.getElementById("about");
    next?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <section
      id="hero"
      className="relative isolate mx-auto flex min-h-[calc(100svh-5rem)] w-full max-w-3xl flex-col items-center justify-center px-6 pb-20 pt-28 text-center"
    >
      {/* Soft drifting aurora backdrop — purely decorative. */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden>
        <div className="animate-aurora absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,hsl(var(--brand)/0.18),transparent_70%)] blur-2xl" />
        <div
          className="animate-aurora absolute bottom-0 right-0 h-72 w-72 rounded-full bg-[radial-gradient(circle,hsl(var(--brand)/0.10),transparent_70%)] blur-2xl"
          style={{ animationDelay: "-6s" }}
        />
      </div>

      {/* Avatar with a slowly rotating conic gradient ring. */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.25, 0.1, 0, 1] as const }}
        className="relative"
      >
        <span className="absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,hsl(var(--brand)),hsl(var(--brand)/0.15),hsl(var(--brand)))] opacity-70 blur-[2px]" />
        {!reduce ? (
          <span className="animate-spin-slow absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,transparent,hsl(var(--brand)/0.45),transparent_60%)]" />
        ) : null}
        <span className="relative block h-24 w-24 overflow-hidden rounded-full border-2 border-background bg-card p-0 md:h-28 md:w-28">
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
              {nameWords.map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
            </span>
          )}
        </span>
        <span
          className="animate-pulse-ring absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-background bg-brand"
          aria-label="Available"
          title="Open to opportunities"
        />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12 }}
        className="mono-label mt-6 text-brand"
      >
        {profile.location ? `${profile.location} · ` : ""}
        <span className="text-muted-foreground">open to work</span>
      </motion.p>

      <h1 className="mt-3 font-grotesk text-[clamp(2.4rem,8vw,4.5rem)] font-bold leading-[1.04] tracking-tight text-foreground">
        {nameWords.map((word, i) => (
          <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom">
            <motion.span
              custom={i}
              variants={wordVariants}
              initial="hidden"
              animate="show"
              className="inline-block"
            >
              {word}
              {i < nameWords.length - 1 ? "\u00A0" : ""}
            </motion.span>
          </span>
        ))}
      </h1>

      {/* Rotating descriptor line — crossfade, never typewriter-cliché. */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-5 flex min-h-[1.6rem] items-center justify-center text-base text-muted-foreground md:text-lg"
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={descIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
          >
            {descriptors[descIndex]}
          </motion.span>
        </AnimatePresence>
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.48 }}
        className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
      >
        {profile.taglineLine2 ? profile.taglineLine2 : null}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.55 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <Link
          to="/projects"
          className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-transform hover:-translate-y-0.5 hover:opacity-90"
        >
          view projects
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <a
          href={profile.resumePath}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-transform hover:-translate-y-0.5 hover:border-brand hover:text-brand"
        >
          <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
          résumé
        </a>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.62 }}
        className="mt-8"
      >
        <SocialRow className="justify-center" />
      </motion.div>

      {/* Inline quick socials (mirrors top 2) — keeps the hero scannable. */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.68 }}
        className="mt-6 flex items-center justify-center gap-5 font-mono text-xs text-muted-foreground"
      >
        {content.profile.socials
          .filter((s) => /github|linkedin/.test(`${s.label}${s.href}`.toLowerCase()))
          .slice(0, 2)
          .map((s, i) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-brand"
              aria-label={s.label}
            >
              {i === 0 ? <Github className="h-3.5 w-3.5" /> : <Linkedin className="h-3.5 w-3.5" />}
              {s.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
            </a>
          ))}
      </motion.div>

      {/* Lightweight stats derived from content — no invented numbers. */}
      {(projectCount > 0 || years) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.75 }}
          className="mt-10 flex items-center gap-8"
        >
          {years ? (
            <Stat label="years active" value={String(years)} />
          ) : null}
          {projectCount > 0 ? (
            <Stat label="projects" value={String(projectCount)} />
          ) : null}
          <Stat label="stack" value={`${content.skills.length}+`} />
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.9 }}
        className="mt-12"
      >
        <button
          type="button"
          onClick={scrollToNext}
          aria-label="Scroll to about"
          className="animate-float-y inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand hover:text-brand"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </motion.div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="font-grotesk text-2xl font-bold text-foreground">{value}</p>
      <p className="mono-label mt-0.5 text-muted-foreground/70">{label}</p>
    </div>
  );
}
