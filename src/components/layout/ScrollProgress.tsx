import { motion, useScroll, useSpring } from "framer-motion";

/**
 * A slim, brand-coloured progress bar pinned to the very top of the viewport
 * that tracks how far the visitor has scrolled through the page.
 */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-brand"
    />
  );
}
