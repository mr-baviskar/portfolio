import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ShuffleTextProps {
  children: string;
  className?: string;
  /** center-weighted stagger for a wave effect */
  center?: boolean;
}

/**
 * Per-character hover "shuffle": the visible copy slides up while an identical
 * copy slides in from below. Mirrors the reference navbar/logo effect.
 */
export function ShuffleText({ children, className, center = false }: ShuffleTextProps) {
  const step = 0.035;
  const chars = children.split("");
  const mid = (chars.length - 1) / 2;

  const delayFor = (i: number) => (center ? step * Math.abs(i - mid) : step * i);

  return (
    <motion.span
      initial="initial"
      whileHover="hovered"
      className={cn("relative block overflow-hidden", className)}
      style={{ lineHeight: 1.15 }}
    >
      <span className="block">
        {chars.map((c, i) => (
          <motion.span
            key={`a-${i}`}
            variants={{ initial: { y: 0 }, hovered: { y: "-100%" } }}
            transition={{ ease: "easeInOut", delay: delayFor(i) }}
            className="inline-block"
          >
            {c === " " ? "\u00A0" : c}
          </motion.span>
        ))}
      </span>
      <span className="absolute inset-0 block" aria-hidden>
        {chars.map((c, i) => (
          <motion.span
            key={`b-${i}`}
            variants={{ initial: { y: "100%" }, hovered: { y: 0 } }}
            transition={{ ease: "easeInOut", delay: delayFor(i) }}
            className="inline-block"
          >
            {c === " " ? "\u00A0" : c}
          </motion.span>
        ))}
      </span>
    </motion.span>
  );
}
