import { query } from "./db.js";

/**
 * Lightweight database-backed rate limiter. Survives serverless cold starts
 * (unlike in-memory counters) and cleans up its own expired rows.
 *
 * Returns true when the request is allowed, false when the limit is exceeded.
 */
export async function rateLimit(
  bucket: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const since = new Date(Date.now() - windowMs);
  await query("delete from rate_events where bucket = $1 and created_at < $2", [bucket, since]);
  const { rows } = await query<{ c: number }>(
    "select count(*)::int as c from rate_events where bucket = $1",
    [bucket],
  );
  if (rows[0].c >= limit) return false;
  await query("insert into rate_events (bucket) values ($1)", [bucket]);
  return true;
}

/** Best-effort client IP from proxy headers (Vercel sets x-forwarded-for). */
export function clientIp(req: { headers: Record<string, unknown>; ip?: string }): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length) return fwd.split(",")[0].trim();
  return req.ip ?? "unknown";
}
