import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const STAGGER = 0.035;

interface TextRollProps {
  children: string;
  className?: string;
  /** Rolls from the middle outward instead of strictly left-to-right. */
  center?: boolean;
}

/**
 * Letter-by-letter roll on hover/focus. Two stacked copies of the text slide
 * past each other (transform only). Non-visual readers get the plain string,
 * and reduced-motion visitors get a static label.
 */
export function TextRoll({ children, className, center = false }: TextRollProps) {
  const reduce = useReducedMotion();
  const chars = Array.from(children);
  const delayFor = (i: number) =>
    center ? STAGGER * Math.abs(i - (chars.length - 1) / 2) : STAGGER * i;

  if (reduce) {
    return <span className={cn("inline-block", className)}>{children}</span>;
  }

  const renderRow = (from: "up" | "down") =>
    chars.map((c, i) => (
      <motion.span
        key={i}
        className="inline-block"
        variants={{
          rest: { y: from === "up" ? 0 : "110%" },
          hover: { y: from === "up" ? "-110%" : 0 },
        }}
        transition={{ ease: "easeInOut", delay: delayFor(i) }}
      >
        {c === " " ? "\u00A0" : c}
      </motion.span>
    ));

  return (
    <motion.span
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus="hover"
      className={cn("relative inline-block overflow-hidden align-bottom", className)}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden className="block">
        {renderRow("up")}
      </span>
      <span aria-hidden className="absolute inset-0 block">
        {renderRow("down")}
      </span>
    </motion.span>
  );
}
