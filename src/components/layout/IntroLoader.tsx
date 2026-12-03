import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const FLAG = "yash-intro-visited";

/** Full-screen intro shown once per session; fades out after a short delay. */
export function IntroLoader() {
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return sessionStorage.getItem(FLAG) !== "true";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(FLAG, "true");
    } catch {
      /* ignore */
    }
    const delay = reduce ? 400 : 1400;
    const t = setTimeout(() => setVisible(false), delay);
    return () => clearTimeout(t);
  }, [visible, reduce]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          role="status"
          aria-label="Loading portfolio"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="font-grotesk text-4xl font-bold tracking-tight"
          >
            yash
            <motion.span
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
            >
              .
            </motion.span>
          </motion.div>
          <span className="absolute bottom-10 left-5 font-mono text-[9px] leading-[1.15] text-foreground/70 sm:bottom-6 sm:left-6">
            cloud · devops · aws
          </span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
