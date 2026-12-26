import type { PostContent } from "@/content/types";

/** The URL segment for a post — its `id`, normalised to a clean slug. */
export function postSlug(post: PostContent): string {
  return post.id;
}

/** Words in a post body (whitespace-delimited, code fences included). */
function wordCount(body?: string): number {
  if (!body) return 0;
  return body.trim().split(/\s+/).filter(Boolean).length;
}

/** Reading time in minutes — the manual override wins, else ~200 wpm. */
export function readingMinutes(post: PostContent): number {
  if (post.readingMinutes && post.readingMinutes > 0) return post.readingMinutes;
  const words = wordCount(post.body);
  return Math.max(1, Math.round(words / 200));
}

/** "12 Mar 2026" when the date parses; otherwise the raw label is kept. */
export function formatDate(date: string): string {
  if (!date) return "";
  const t = Date.parse(date);
  if (Number.isNaN(t)) return date;
  return new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function postCategories(posts: PostContent[]): string[] {
  return Array.from(new Set(posts.map((p) => p.category?.trim()).filter(Boolean) as string[]));
}

export function postTags(posts: PostContent[]): string[] {
  return Array.from(new Set(posts.flatMap((p) => p.tags ?? []).map((t) => t.trim()).filter(Boolean)));
}

/**
 * Related posts: same category first, then shared tags, then most recent —
 * always excluding the current post and capped at `limit`.
 */
export function relatedPosts(posts: PostContent[], current: PostContent, limit = 3): PostContent[] {
  const others = posts.filter((p) => p.id !== current.id);
  const score = (p: PostContent) => {
    let s = 0;
    if (current.category && p.category === current.category) s += 3;
    const shared = (p.tags ?? []).filter((t) => (current.tags ?? []).includes(t)).length;
    s += shared;
    return s;
  };
  return others
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.p);
}

/** Newest-first ordering by parsed date (falls back to authored order). */
export function sortedByDate(posts: PostContent[]): PostContent[] {
  return [...posts].sort((a, b) => {
    const ta = Date.parse(a.date);
    const tb = Date.parse(b.date);
    if (Number.isNaN(ta) || Number.isNaN(tb)) return 0;
    return tb - ta;
  });
}
