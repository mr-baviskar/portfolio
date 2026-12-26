import { motion, useReducedMotion } from "framer-motion";

const STAGES = ["commit", "build", "test", "deploy"];

/**
 * Branded boot splash: an outline cloud draws in, then a small
 * commit → build → test → deploy pipeline lights up stage by stage.
 *
 * Visibility is owned by ContentProvider — it is mounted while the owner's
 * content is still loading and unmounted (fading out via the parent's
 * AnimatePresence) once the content is ready. That way visitors never see a
 * blank "loading…" wall or a flash of the bundled default content.
 */
export function IntroLoader() {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-6 bg-background"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      role="status"
      aria-label="Loading portfolio"
    >
      <svg width="88" height="60" viewBox="0 0 88 60" fill="none" aria-hidden>
        <motion.path
          d="M26 40a11 11 0 0 1 1.6-21.9 15 15 0 0 1 28.2-4.2A12 12 0 0 1 62 40Z"
          stroke="hsl(var(--brand))"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 } as never}
          animate={{ pathLength: 1, opacity: 1 } as never}
          transition={{ duration: reduce ? 0 : 0.7, ease: "easeInOut" }}
        />
        {STAGES.map((_, i) => (
          <motion.circle
            key={i}
            cx={26 + i * 12}
            cy={52}
            r="3"
            fill="hsl(var(--brand-3))"
            initial={{ opacity: 0.15, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: reduce ? 0 : 0.5 + i * 0.12,
              duration: 0.3,
              ease: "easeOut",
            }}
            style={{ transformOrigin: `${26 + i * 12}px 52px` }}
          />
        ))}
      </svg>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduce ? 0 : 0.35, duration: 0.4 }}
        className="mono text-xs tracking-[0.2em] text-muted-foreground"
      >
        yash@cloud ~ booting
        <span className="animate-cursor text-brand">_</span>
      </motion.p>
    </motion.div>
  );
}
