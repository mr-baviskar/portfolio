// Generates src/data/github-commits.json with REAL monthly public-commit counts
// for the portfolio owner, straight from GitHub's commit-search API.
//
// Runs automatically before `npm run build` (see package.json "prebuild").
// - Uses GITHUB_TOKEN if present (higher rate limit); works unauthenticated too.
// - If the network / rate limit prevents a complete fetch, it exits 0 WITHOUT
//   overwriting the committed snapshot, so the build never breaks and the card
//   always has real (never invented) numbers to render.
import { writeFileSync } from "node:fs";

const USER = "yashbaviskar15";
const MONTHS = 6; // last N complete months
const OUT = new URL("../src/data/github-commits.json", import.meta.url);
const TOKEN = process.env.GITHUB_TOKEN;

function monthWindow(count) {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const out = [];
  for (let i = count; i >= 1; i -= 1) {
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function countCommits(from, to) {
  const url = `https://api.github.com/search/commits?q=author:${USER}+author-date:${from}..${to}&per_page=1`;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: "application/vnd.github+json",
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      },
    });
    if (res.ok) {
      const json = await res.json();
      return json.total_count ?? 0;
    }
    if (res.status === 403 || res.status === 429) {
      const reset = Number(res.headers.get("x-ratelimit-reset")) * 1000;
      const wait = Math.max(2000, Math.min(reset - Date.now() + 500, 20000));
      await sleep(wait);
      continue;
    }
    throw new Error(`GitHub responded ${res.status}`);
  }
  throw new Error("GitHub rate limit not cleared");
}

async function main() {
  const months = monthWindow(MONTHS);
  const buckets = [];
  for (const m of months) {
    const value = await countCommits(m.from, m.to);
    buckets.push({ label: m.label, from: m.from, value });
    await sleep(1200); // stay well within the 10 req/min search budget
  }
  const payload = {
    generatedAt: new Date().toISOString(),
    user: USER,
    total: buckets.reduce((s, b) => s + b.value, 0),
    months: buckets,
  };
  writeFileSync(OUT, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`[github-commits] wrote ${buckets.length} months · total ${payload.total}`);
}

main().catch((err) => {
  console.warn(`[github-commits] skipped refresh (${err.message}); keeping committed snapshot.`);
  process.exit(0); // never fail the build
});
