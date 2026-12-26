import type { Request, Response } from "express";
import { getAllContent } from "./db.js";
import { env } from "./env.js";

/** Routes that always exist in the SPA, regardless of stored content. */
const STATIC_ROUTES = [
  "/",
  "/about",
  "/experience",
  "/skills",
  "/projects",
  "/blogs",
  "/resume",
  "/contact",
];

/** Best-effort absolute site origin for canonical sitemap URLs. */
function siteBase(req: Request): string {
  const configured = env.publicSiteUrl?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const proto = (req.get("x-forwarded-proto") ?? req.protocol ?? "https").split(",")[0].trim();
  return `${proto}://${req.get("host")}`;
}

/**
 * Dynamic sitemap: the fixed SPA routes plus every project and article the
 * owner has published. Falls back to the static routes if the database is
 * unreachable, so the endpoint never 500s for crawlers.
 */
export async function sitemapHandler(req: Request, res: Response) {
  const base = siteBase(req);
  const paths = [...STATIC_ROUTES];
  try {
    const content = await getAllContent();
    (content.projects ?? []).forEach((p) => p?.id && paths.push(`/projects/${p.id}`));
    (content.posts ?? []).forEach((p) => p?.id && paths.push(`/blogs/${p.id}`));
  } catch {
    /* database unavailable — serve the static routes only */
  }

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    paths.map((p) => `  <url><loc>${base}${p}</loc></url>`).join("\n") +
    `\n</urlset>\n`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.send(body);
}

/**
 * robots.txt pointing crawlers at the dynamic sitemap. We deliberately do NOT
 * list the dashboard path here (a `Disallow` line would advertise it); the
 * admin route instead sends an `X-Robots-Tag: noindex` header (see vercel.json)
 * so it stays out of search results without being named.
 */
export function robotsHandler(req: Request, res: Response) {
  const base = siteBase(req);
  const body =
    `User-agent: *\n` +
    `Allow: /\n\n` +
    `Sitemap: ${base}/sitemap.xml\n`;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.send(body);
}
