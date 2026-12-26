import type { CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import type { ProjectAnimation, ProjectTheme } from "@/content/types";

/** Human labels for the dashboard selects. */
export const PROJECT_ANIMATION_LABELS: Record<ProjectAnimation, string> = {
  none: "None (plain)",
  contour: "Contour rings",
  grid: "Dot grid",
  aurora: "Aurora blobs",
  waves: "Waves",
  rays: "Light rays",
  particles: "Particles",
};

interface ThemePreset {
  label: string;
  /** Accent applied as --brand in light mode. */
  accent: string;
  /** Accent applied as --brand in dark mode. */
  accentDark: string;
}

export const PROJECT_THEME_PRESETS: Record<ProjectTheme, ThemePreset> = {
  mono: { label: "Monochrome", accent: "0 0% 5.5%", accentDark: "0 0% 96%" },
  ocean: { label: "Ocean", accent: "205 85% 40%", accentDark: "205 90% 66%" },
  sunset: { label: "Sunset", accent: "22 88% 48%", accentDark: "26 95% 66%" },
  forest: { label: "Forest", accent: "152 55% 32%", accentDark: "152 55% 55%" },
  violet: { label: "Violet", accent: "265 68% 52%", accentDark: "265 85% 74%" },
  rose: { label: "Rose", accent: "340 72% 48%", accentDark: "340 85% 70%" },
};

/** Order used to auto-assign a distinct animation/theme when none is set. */
const ANIMATION_CYCLE: ProjectAnimation[] = [
  "contour",
  "grid",
  "aurora",
  "waves",
  "rays",
  "particles",
];
const THEME_CYCLE: ProjectTheme[] = ["ocean", "violet", "forest", "sunset", "rose", "mono"];

/**
 * Every project gets a different animation and accent out of the box (derived
 * from its position in the list) unless the owner overrides them in /admin.
 */
export function resolveProjectLook(index: number, animation?: ProjectAnimation, theme?: ProjectTheme) {
  const i = Number.isFinite(index) && index >= 0 ? index : 0;
  return {
    animation: animation ?? ANIMATION_CYCLE[i % ANIMATION_CYCLE.length],
    theme: theme ?? THEME_CYCLE[i % THEME_CYCLE.length],
  };
}

/** Inline CSS vars that retheme a project detail page to its accent. */
export function projectThemeStyle(theme: ProjectTheme, isDark: boolean): CSSProperties {
  const preset = PROJECT_THEME_PRESETS[theme];
  return {
    "--brand": isDark ? preset.accentDark : preset.accent,
    "--brand-foreground": isDark ? "0 0% 5%" : "0 0% 100%",
  } as CSSProperties;
}

/** Deterministic float positions for the particle field. */
function buildParticles(count: number) {
  const rnd = (i: number, n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return Array.from({ length: count }, (_, i) => ({
    left: rnd(i, 1) * 100,
    top: rnd(i, 2) * 100,
    size: 2 + rnd(i, 3) * 4,
    delay: rnd(i, 4) * 10,
    duration: 9 + rnd(i, 5) * 12,
    opacity: 0.12 + rnd(i, 6) * 0.3,
  }));
}

const PARTICLES = buildParticles(34);

const STROKE = "hsl(var(--foreground) / 0.12)";

function Grid() {
  return (
    <div
      className="animate-grid-pan absolute inset-0"
      style={{
        backgroundImage: "radial-gradient(hsl(var(--foreground) / 0.16) 1px, transparent 1px)",
        backgroundSize: "26px 26px",
      }}
    />
  );
}

function Aurora() {
  const blobs = [
    { cls: "-left-1/4 -top-1/4 h-[70vmax] w-[70vmax]", dur: "20s", delay: "0s", alpha: 0.1 },
    { cls: "-right-1/4 top-1/4 h-[60vmax] w-[60vmax]", dur: "26s", delay: "-7s", alpha: 0.08 },
    { cls: "bottom-[-20%] left-1/4 h-[55vmax] w-[55vmax]", dur: "32s", delay: "-14s", alpha: 0.07 },
  ];
  return (
    <div className="absolute inset-0">
      {blobs.map((b, i) => (
        <div
          key={i}
          className={`animate-aurora absolute rounded-full blur-3xl ${b.cls}`}
          style={{
            background: `radial-gradient(circle, hsl(var(--foreground) / ${b.alpha}), transparent 70%)`,
            animationDuration: b.dur,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
}

function Contour() {
  return (
    <div className="absolute left-1/2 top-1/2 h-[170vmax] w-[170vmax] -translate-x-1/2 -translate-y-1/2">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="animate-contour-ring h-full w-full">
        {Array.from({ length: 18 }).map((_, i) => (
          <ellipse
            key={i}
            cx="50"
            cy="50"
            rx={4 + i * 2.8}
            ry={3 + i * 2.2}
            fill="none"
            stroke={STROKE}
            strokeWidth="0.22"
          />
        ))}
      </svg>
    </div>
  );
}

function Waves() {
  const reduce = useReducedMotion();
  // One period is 600 user units; the group slides by exactly one period so the
  // loop is seamless.
  const period = 600;
  const d = "M0 100 C 100 40, 200 40, 300 100 C 400 160, 500 160, 600 100";
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="h-full w-full">
        {[0, 1, 2, 3, 4].map((row) => {
          const y = 40 + row * 30;
          return (
            <g key={row} transform={`translate(0 ${y - 100})`}>
              {!reduce ? (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from={`0 ${y - 100}`}
                  to={`-${period} ${y - 100}`}
                  dur={`${16 + row * 3}s`}
                  repeatCount="indefinite"
                />
              ) : null}
              {[0, period, period * 2].map((off) => (
                <path
                  key={off}
                  transform={`translate(${off} 0)`}
                  d={d}
                  fill="none"
                  stroke={STROKE}
                  strokeWidth="1.4"
                />
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Rays() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div
        className="animate-ray-spin h-[170vmax] w-[170vmax]"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, hsl(var(--foreground) / 0.07) 7deg, transparent 14deg, transparent 36deg, hsl(var(--foreground) / 0.05) 43deg, transparent 50deg, transparent 76deg, hsl(var(--foreground) / 0.06) 83deg, transparent 90deg, transparent 120deg, hsl(var(--foreground) / 0.05) 127deg, transparent 134deg, transparent 170deg, hsl(var(--foreground) / 0.07) 177deg, transparent 184deg, transparent 220deg, hsl(var(--foreground) / 0.05) 227deg, transparent 234deg, transparent 275deg, hsl(var(--foreground) / 0.06) 282deg, transparent 289deg, transparent 330deg, hsl(var(--foreground) / 0.05) 337deg, transparent 344deg)",
          WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 72%)",
          maskImage: "radial-gradient(circle, #000 0%, transparent 72%)",
        }}
      />
    </div>
  );
}

function Particles() {
  return (
    <div className="absolute inset-0">
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="animate-float-y absolute rounded-full bg-foreground"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `-${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Fixed, non-interactive backdrop for a project detail page. Each preset is a
 * low-contrast layer so the page copy stays legible on top.
 */
export function ProjectBackground({ animation }: { animation: ProjectAnimation }) {
  if (animation === "none") return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {animation === "contour" ? <Contour /> : null}
      {animation === "grid" ? <Grid /> : null}
      {animation === "aurora" ? <Aurora /> : null}
      {animation === "waves" ? <Waves /> : null}
      {animation === "rays" ? <Rays /> : null}
      {animation === "particles" ? <Particles /> : null}
    </div>
  );
}
