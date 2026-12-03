import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const FLAG = "portfolio-boot-visited";

/** Brief boot sequence shown once per session. */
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
    const delay = reduce ? 350 : 1200;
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
          <div className="w-full max-w-sm px-6 font-mono text-sm">
            <p className="text-brand">
              <span className="text-muted-foreground">yash@cloud</span>:~$ boot
            </p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-2 text-muted-foreground"
            >
              initializing portfolio
              <span className="animate-cursor text-brand">_</span>
            </motion.p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
