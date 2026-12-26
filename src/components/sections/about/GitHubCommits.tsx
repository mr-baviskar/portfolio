import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { GitHubMonth } from "@/content/types";
import snapshot from "@/data/github-commits.json";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";

/** How often an open tab re-checks GitHub (the API caches for 30 minutes). */
const REFRESH_MS = 5 * 60 * 1000;

/** Bars shown in the chart — the trailing months ending at the current one. */
const MONTHS_SHOWN = 6;

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * The trailing `count` months ending at the current month, oldest first. Built
 * from `new Date()` on every render so the chart advances on its own as the
 * calendar rolls over, with no redeploy.
 */
function currentMonthWindow(count: number): { label: string; key: string }[] {
  const now = new Date();
  const out: { label: string; key: string }[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      label: MONTH_LABELS[d.getMonth()],
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
    });
  }
  return out;
}

/**
 * Maps month values onto the current trailing window, so the chart always ends
 * on the live month even when it is rendering the build-time snapshot.
 */
function ontoCurrentWindow(feed: GitHubMonth[]): GitHubMonth[] {
  const byMonth = new Map<string, number>();
  for (const m of feed) {
    if (m.from) byMonth.set(m.from.slice(0, 7), Number(m.value) || 0);
  }
  if (byMonth.size === 0) return feed;
  return currentMonthWindow(MONTHS_SHOWN).map((w) => ({
    label: w.label,
    value: byMonth.get(w.key) ?? 0,
  }));
}

/**
 * GitHub activity — a short commit bar chart in the style of the reference's
 * "GitHub Commits" card. Shows the account's public repo count, its total
 * activity for the trailing 6 months and a per-month bar chart that prints each
 * month's commit count above its bar. Figures are fetched live from GitHub
 * through our cached /api/github/commits endpoint, falling back to the
 * build-time snapshot (scripts/fetch-commits.mjs) when that is unavailable.
 * Months saved from /admin still win, so the owner can pin the chart if they
 * want to.
 */
export function GitHubCommits() {
  const { content } = useContent();
  const cfg = content.github;
  const user = cfg.user || snapshot.user;
  const pinned = cfg.months.length > 0;

  const [live, setLive] = useState<{
    months: GitHubMonth[];
    total: number;
    repos: number;
  } | null>(null);

  useEffect(() => {
    if (pinned) return;
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(`/api/github/commits?user=${encodeURIComponent(user)}&months=${MONTHS_SHOWN}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          months?: GitHubMonth[];
          total?: number;
          repos?: number;
        };
        if (cancelled || !Array.isArray(data.months) || data.months.length === 0) return;
        setLive({
          months: data.months,
          total: Number(data.total) || 0,
          repos: Number(data.repos) || 0,
        });
      } catch {
        /* offline, or GitHub unreachable — the baked snapshot stands in */
      }
    };

    void load();
    const id = window.setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [pinned, user]);

  const months = pinned ? cfg.months : ontoCurrentWindow(live?.months ?? snapshot.months);
  const total = cfg.total > 0 ? cfg.total : (live?.total ?? months.reduce((n, m) => n + (Number(m.value) || 0), 0));
  // Public repo count, live from GitHub with the build snapshot as the fallback.
  const repos = live?.repos ?? snapshot.repos ?? 0;
  const isLive = !pinned && live !== null;
  const GITHUB_URL = `https://github.com/${user}`;
  const max = Math.max(1, ...months.map((m) => m.value));

  if (total <= 0) {
    return (
      <div className="flex h-full flex-col">
        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          GitHub Commits
        </p>
        <p className="text-base font-bold tracking-tight text-foreground">Public activity</p>
        <p className="mt-1 text-sm text-muted-foreground">Cloud &amp; DevOps work, built in the open.</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1 pt-3 font-mono text-xs uppercase tracking-wider text-foreground/80 transition-opacity hover:opacity-70"
        >
          view profile <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          GitHub Commits
        </p>
        {isLive ? (
          <span
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
            title={`Live from github.com/${user}`}
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
            live
          </span>
        ) : null}
      </div>

      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        title={`${total} commits and ${repos} public repositories on github.com/${user}`}
        className="group/gh mb-3 flex items-end justify-between gap-3"
      >
        <span className="flex flex-col">
          <span className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tabular-nums text-foreground">{total}</span>
            <span className="text-xs text-muted-foreground">commits</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover/gh:-translate-y-0.5 group-hover/gh:translate-x-0.5" />
          </span>
          <span className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            last 6 months
          </span>
        </span>
        {repos > 0 ? (
          <span className="flex flex-col items-end">
            <span className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tabular-nums text-foreground">{repos}</span>
              <span className="text-xs text-muted-foreground">repos</span>
            </span>
            <span className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              public
            </span>
          </span>
        ) : null}
      </a>

      <div className="flex min-h-[80px] flex-1 items-end gap-2">
        {months.map((m, i) => {
          // Keep the tooltip inside the card at the two edges.
          const align =
            i === 0 ? "left-0" : i === months.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2";
          return (
            <div
              key={`${m.label}-${i}`}
              className="group/bar relative flex h-full flex-1 flex-col items-center gap-1"
            >
              {/* Per-month commit count, always visible above the bar. */}
              <span className="font-mono text-[10px] font-semibold leading-none tabular-nums text-foreground/70">
                {m.value}
              </span>
              <div className="relative flex w-full flex-1 items-end justify-center">
                <div className="relative w-full" style={{ height: `${Math.max(6, (m.value / max) * 100)}%` }}>
                  {/* UI tooltip — appears on bar hover and keyboard focus. */}
                  <div
                    role="tooltip"
                    className={cn(
                      "pointer-events-none absolute bottom-full z-20 mb-2 whitespace-nowrap rounded-lg border border-border bg-popover px-2.5 py-1.5 text-center opacity-0 shadow-[0_10px_30px_-12px_hsl(var(--foreground)/0.45)] transition-opacity duration-150 group-hover/bar:opacity-100 group-focus-within/bar:opacity-100",
                      align,
                    )}
                  >
                    <span className="block font-grotesk text-sm font-bold leading-none text-foreground">
                      {m.value}
                    </span>
                    <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      commit{m.value === 1 ? "" : "s"} · {m.label}
                    </span>
                  </div>
                  <div
                    tabIndex={0}
                    role="img"
                    aria-label={`${m.value} commit${m.value === 1 ? "" : "s"} in ${m.label}`}
                    className="h-full w-full rounded-sm bg-foreground/80 outline-none transition-colors duration-300 group-hover/bar:bg-brand focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:ring-offset-background"
                  />
                </div>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">{m.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
