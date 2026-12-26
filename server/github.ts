/**
 * Live GitHub activity — monthly commit counts parsed from GitHub's public
 * contribution calendar (https://github.com/users/<user>/contributions).
 *
 * `scripts/fetch-commits.mjs` bakes the same numbers into a build-time snapshot;
 * this module lets the About card refresh while the site is open, without a
 * redeploy. Results are memoised briefly so page views never hammer GitHub.
 */

const MONTHS_MAX = 12;
const CACHE_MS = 30 * 60 * 1000;

export interface MonthlyCommitPoint {
  label: string;
  from: string;
  value: number;
}

export interface MonthlyCommits {
  user: string;
  generatedAt: string;
  /** Public repository count for the account. */
  repos: number;
  /** Sum of the requested `months` window. */
  total: number;
  /** Total contributions across the full calendar (trailing 12 months). */
  yearTotal: number;
  months: MonthlyCommitPoint[];
}

/** GitHub usernames: alphanumeric with single hyphens, max 39 characters. */
export function isGitHubUser(value: string): boolean {
  return /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(value);
}

/** Coerces a query value into a sane month count (1–12, default 6). */
export function clampMonths(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 6;
  return Math.min(MONTHS_MAX, Math.max(1, Math.trunc(n)));
}

function monthWindow(count: number): { label: string; from: string; to: string }[] {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const out: { label: string; from: string; to: string }[] = [];
  // Window ends on the current month so today's activity is included.
  for (let i = count - 1; i >= 0; i -= 1) {
    const first = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = first.getFullYear();
    const m = first.getMonth();
    const lastDay = new Date(y, m + 1, 0).getDate();
    out.push({
      label: first.toLocaleString("en-US", { month: "short" }),
      from: `${y}-${pad(m + 1)}-01`,
      to: `${y}-${pad(m + 1)}-${pad(lastDay)}`,
    });
  }
  return out;
}

/**
 * Parses day cells (`id` ↔ `data-date`) and their tool-tip counts
 * ("No contributions on …" / "3 contributions on …") into a date → count map.
 */
function parseDaily(html: string): Map<string, number> {
  const byId = new Map<string, string>();
  const daily = new Map<string, number>();

  const cellRe = /<td\b[^>]*>/g;
  let m: RegExpExecArray | null;
  while ((m = cellRe.exec(html))) {
    const tag = m[0];
    const id = /id="(contribution-day-component-[\d-]+)"/.exec(tag);
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag);
    if (id && date) {
      byId.set(id[1], date[1]);
      daily.set(date[1], 0);
    }
  }

  const tipRe = /<tool-tip\b[^>]*for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  while ((m = tipRe.exec(html))) {
    const date = byId.get(m[1]);
    if (!date) continue;
    const num = /(\d+)\s+contribution/.exec(m[2]);
    daily.set(date, num ? Number(num[1]) : 0);
  }

  return daily;
}

async function fetchDaily(user: string): Promise<Map<string, number>> {
  const res = await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`, {
    signal: AbortSignal.timeout(15000),
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; portfolio-live)",
      Accept: "text/html",
    },
  });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  return parseDaily(await res.text());
}

/** Public repository count straight from the GitHub REST API. */
async function fetchRepos(user: string): Promise<number> {
  const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`, {
    signal: AbortSignal.timeout(15000),
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; portfolio-live)",
      Accept: "application/vnd.github+json",
    },
  });
  if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);
  const data = (await res.json()) as { public_repos?: number };
  return Number(data.public_repos) || 0;
}

let cache: { key: string; at: number; payload: MonthlyCommits } | null = null;

/** Monthly commit counts for the last `months` months, ending with the current one. */
export async function getMonthlyCommits(user: string, months: number): Promise<MonthlyCommits> {
  const key = `${user}:${months}`;
  if (cache && cache.key === key && Date.now() - cache.at < CACHE_MS) return cache.payload;

  const [daily, repos] = await Promise.all([
    fetchDaily(user),
    fetchRepos(user).catch(() => 0),
  ]);
  if (daily.size === 0) throw new Error("No contribution data returned");

  const points = monthWindow(months).map((w) => {
    let value = 0;
    for (const [date, count] of daily) {
      if (date >= w.from && date <= w.to) value += count;
    }
    return { label: w.label, from: w.from, value };
  });

  // The calendar spans a full year, so its sum is the account's real total
  // activity for the trailing 12 months.
  const yearTotal = [...daily.values()].reduce((sum, count) => sum + count, 0);

  const payload: MonthlyCommits = {
    user,
    generatedAt: new Date().toISOString(),
    repos,
    total: points.reduce((sum, point) => sum + point.value, 0),
    yearTotal,
    months: points,
  };
  cache = { key, at: Date.now(), payload };
  return payload;
}
