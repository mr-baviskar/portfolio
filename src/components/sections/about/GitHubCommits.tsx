import { ArrowUpRight } from "lucide-react";
import snapshot from "@/data/github-commits.json";

// Implements the reference's "GitHub Commits" bento cell (COMPONENTS.md §GitHubCommits).
// The monthly counts are REAL public-commit totals fetched from GitHub's search API at
// build time (see scripts/fetch-commits.mjs, run via the "prebuild" script) — no invented
// numbers, and no runtime network request (so the card is instant and the console stays clean).
const GITHUB_URL = `https://github.com/${snapshot.user}`;
const months = snapshot.months;
const total = snapshot.total;
const max = Math.max(1, ...months.map((m) => m.value));

export function GitHubCommits() {
  if (total <= 0) {
    return (
      <div className="flex h-full flex-col">
        <p className="mb-3 font-['Inter'] text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          GitHub commits
        </p>
        <p className="font-serif text-lg font-bold tracking-tight text-foreground">Public activity</p>
        <p className="mt-1 text-sm text-muted-foreground">Cloud &amp; DevOps work, built in the open.</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-foreground transition-opacity hover:opacity-70"
        >
          View profile <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <p className="mb-3 font-['Inter'] text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        GitHub commits
      </p>
      <a
        href={GITHUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group/gh inline-flex items-baseline gap-2"
      >
        <span className="font-mono text-3xl font-bold tabular-nums text-foreground">{total}</span>
        <span className="text-xs text-muted-foreground">commits · last {months.length} months</span>
        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover/gh:-translate-y-0.5 group-hover/gh:translate-x-0.5" />
      </a>
      <div className="mt-auto flex items-end gap-1.5 pt-4" aria-hidden>
        {months.map((m) => (
          <div key={m.from} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-12 w-full items-end">
              <div
                className="w-full rounded-sm bg-foreground/80"
                style={{ height: `${Math.max(6, (m.value / max) * 100)}%` }}
              />
            </div>
            <span className="font-mono text-[10px] text-muted-foreground">{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
