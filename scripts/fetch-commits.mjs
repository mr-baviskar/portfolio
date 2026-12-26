// Generates src/data/github-commits.json with REAL monthly contribution counts
// for the portfolio owner, parsed from GitHub's public contribution calendar.
//
// Runs automatically before `npm run build` (see package.json "prebuild").
// - Reads https://github.com/users/<user>/contributions (no token required).
// - If the network, a rate limit or a markup change prevents a complete fetch,
//   it exits 0 WITHOUT overwriting the committed snapshot, so the build never
//   breaks and the card always has real (never invented) numbers to render.
//
// Note: GitHub's commit-search API (`/search/commits?q=author:<user>`) matches
// the commit author *name*, not the account, so it returns global garbage for
// a username. The contribution calendar is the reliable per-day source.
import { writeFileSync } from "node:fs";

const USER = "mr-baviskar";
const MONTHS = 6; // last N months, including the current one
const OUT = new URL("../src/data/github-commits.json", import.meta.url);

function monthWindow(count) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const out = [];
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

async function fetchCalendar() {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    signal: AbortSignal.timeout(15000),
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; portfolio-build)",
      Accept: "text/html",
    },
  });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  return res.text();
}

/** Public repository count straight from the GitHub REST API. */
async function fetchRepos() {
  const res = await fetch(`https://api.github.com/users/${USER}`, {
    signal: AbortSignal.timeout(15000),
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; portfolio-build)",
      Accept: "application/vnd.github+json",
    },
  });
  if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);
  const data = await res.json();
  return Number(data.public_repos) || 0;
}

/**
 * Parses day cells (`id` ↔ `data-date`) and their tool-tip counts
 * ("No contributions on …" / "3 contributions on …") into a date → count map.
 */
function parseDaily(html) {
  const byId = new Map();
  const cellRe = /<td\b[^>]*>/g;
  let m;
  while ((m = cellRe.exec(html))) {
    const tag = m[0];
    const id = /id="(contribution-day-component-[\d-]+)"/.exec(tag);
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag);
    if (id && date) byId.set(id[1], { date: date[1], count: 0 });
  }
  const tipRe = /<tool-tip\b[^>]*for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  while ((m = tipRe.exec(html))) {
    const entry = byId.get(m[1]);
    if (!entry) continue;
    const num = /(\d+)\s+contribution/.exec(m[2]);
    entry.count = num ? Number(num[1]) : 0;
  }
  return byId;
}

async function main() {
  const [html, repos] = await Promise.all([
    fetchCalendar(),
    fetchRepos().catch((err) => {
      console.warn(`[github-commits] repo count skipped (${err.message})`);
      return 0;
    }),
  ]);
  const daily = parseDaily(html);
  if (daily.size === 0) throw new Error("no contribution cells found");

  const months = monthWindow(MONTHS).map((w) => {
    let value = 0;
    for (const { date, count } of daily.values()) {
      if (date >= w.from && date <= w.to) value += count;
    }
    return { label: w.label, from: w.from, value };
  });

  // The contribution calendar spans a full year, so its sum is the account's
  // real total activity for the trailing 12 months.
  const yearTotal = [...daily.values()].reduce((sum, day) => sum + day.count, 0);

  const payload = {
    generatedAt: new Date().toISOString(),
    user: USER,
    repos,
    total: months.reduce((sum, b) => sum + b.value, 0),
    yearTotal,
    months,
  };
  writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(
    `[github-commits] wrote ${months.length} months · total ${payload.total} · year ${yearTotal} · repos ${repos}`,
  );
}

main().catch((err) => {
  console.warn(`[github-commits] skipped refresh (${err.message}); keeping committed snapshot.`);
  process.exit(0); // never fail the build
});
