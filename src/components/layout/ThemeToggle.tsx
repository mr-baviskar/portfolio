import { motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect } from "react";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

/**
 * Sun/moon morph toggle. The sun (disc + rays) and the moon both scale and
 * draw in via pathLength so switching reads as a single morph. Transform and
 * opacity only; reduced-motion users get an instant swap.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const sunScale = useMotionValue(isDark ? 0 : 1);
  const moonScale = useMotionValue(isDark ? 1 : 0);
  const sunPath = useTransform(sunScale, [0.6, 1], [0, 1]);
  const moonPath = useTransform(moonScale, [0.6, 1], [0, 1]);

  useEffect(() => {
    sunScale.set(isDark ? 0 : 1);
    moonScale.set(isDark ? 1 : 0);
  }, [isDark, sunScale, moonScale]);

  const duration = reduce ? 0 : 0.6;
  const sunParts = [
    "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M12 3v1",
    "M12 20v1",
    "M3 12h1",
    "M20 12h1",
    "m18.364 5.636-.707.707",
    "m6.343 17.657-.707.707",
    "m5.636 5.636.707.707",
    "m17.657 17.657.707.707",
  ];

  return (
    <button
      type="button"
      onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={isDark}
      className={cn(
        "tap-target inline-flex shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-brand hover:text-brand",
        className,
      )}
    >
      <motion.svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {/* Sun */}
        {sunParts.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            style={{ pathLength: sunPath, scale: sunScale, transformOrigin: "50% 50%" }}
            transition={{ duration }}
          />
        ))}
        {/* Moon */}
        <motion.path
          d="M12 3a6.36 6.36 0 0 0 9 9 9 9 0 1 1-9-9"
          style={{ pathLength: moonPath, scale: moonScale, transformOrigin: "50% 50%" }}
          transition={{ duration }}
        />
      </motion.svg>
    </button>
  );
}
