/**
 * Static pre-rendering for SEO.
 *
 * After `vite build`, this serves the built `dist/` folder over a throwaway
 * local HTTP server, loads each route in a headless browser and writes the
 * fully rendered HTML back into `dist/<route>/index.html`. Search engines and
 * social crawlers then receive real markup instead of an empty `<div id="root">`.
 *
 * It is intentionally non-fatal: if no Chrome is available (or anything else
 * goes wrong) it logs a warning and exits 0 so a deploy is never blocked.
 *
 * Chrome is resolved from:
 *   1. PUPPETEER_EXECUTABLE_PATH / CHROME_PATH
 *   2. the local Puppeteer cache (~/.cache/puppeteer/chrome)
 *   3. common system Chrome/Chromium locations
 */
import { createServer } from "node:http";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { readFile, stat, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const routesPath = path.join(root, "prerender-routes.json");
const port = Number(process.env.PRERENDER_PORT || 4173);

/** Same-origin file the injected content is written to (mirrors theme-init.js). */
const CONTENT_SCRIPT = "portfolio-content.js";

let server;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Find a usable Chrome/Chromium binary, or return null. */
function resolveChrome() {
  const explicit = [process.env.PUPPETEER_EXECUTABLE_PATH, process.env.CHROME_PATH].filter(Boolean);
  for (const candidate of explicit) if (existsSync(candidate)) return candidate;

  const cacheRoots = [];
  if (process.env.PUPPETEER_CACHE_DIR) cacheRoots.push(path.join(process.env.PUPPETEER_CACHE_DIR, "chrome"));
  cacheRoots.push(path.join(os.homedir(), ".cache", "puppeteer", "chrome"));

  const relativeBins = [
    "chrome-linux64/chrome",
    "chrome-linux/chrome",
    "chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
    "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
    "chrome-win64/chrome.exe",
  ];
  for (const cacheRoot of cacheRoots) {
    if (!existsSync(cacheRoot)) continue;
    for (const version of readdirSync(cacheRoot).sort().reverse()) {
      for (const relative of relativeBins) {
        const bin = path.join(cacheRoot, version, relative);
        if (existsSync(bin)) return bin;
      }
    }
  }

  const systemBins = [
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/snap/bin/chromium",
  ];
  for (const bin of systemBins) if (existsSync(bin)) return bin;

  return null;
}

/**
 * Loads the owner's saved sections so they can be baked into the static HTML.
 * Prefers an explicit `PRERENDER_CONTENT_URL`, else queries the same Postgres
 * `content` table the API reads from. Returns null when neither is available.
 */
async function loadOwnerContent() {
  const url = process.env.PRERENDER_CONTENT_URL;
  if (url) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return data?.content ?? data ?? null;
    } catch (error) {
      console.warn(`[prerender] content URL fetch failed: ${error?.message ?? error}`);
      return null;
    }
  }

  const connectionString =
    process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
  if (!connectionString) return null;

  try {
    const { default: pg } = await import("pg");
    const isLocal = /localhost|127\.0\.0\.1|::1/.test(connectionString);
    const pool = new pg.Pool({
      connectionString,
      ssl: isLocal ? undefined : { rejectUnauthorized: false },
      max: 2,
      connectionTimeoutMillis: 8000,
    });
    try {
      const { rows } = await pool.query("select key, value from content");
      const out = {};
      for (const row of rows) out[row.key] = row.value;
      return out;
    } finally {
      await pool.end().catch(() => {});
    }
  } catch (error) {
    console.warn(`[prerender] owner content unavailable: ${error?.message ?? error}`);
    return null;
  }
}

/**
 * Writes the owner's content to `dist/portfolio-content.js` and references it
 * from `dist/index.html`. The headless render below uses that same index.html,
 * so every pre-rendered route — and the client — starts with the owner's data
 * rather than the bundled defaults.
 */
async function injectOwnerContent(content) {
  if (!content || typeof content !== "object" || Object.keys(content).length === 0) return false;

  // `</script>`-safe serialisation of the section map.
  const payload = JSON.stringify(content).replace(/</g, "\\u003c");
  await writeFile(
    path.join(distDir, CONTENT_SCRIPT),
    `window.__PORTFOLIO_CONTENT__=${payload};\n`,
    "utf8",
  );

  const indexFile = path.join(distDir, "index.html");
  let html = await readFile(indexFile, "utf8");
  if (!html.includes(CONTENT_SCRIPT)) {
    html = html.replace("</head>", `    <script src="/${CONTENT_SCRIPT}"></script>\n  </head>`);
    await writeFile(indexFile, html, "utf8");
  }
  return true;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Turns a /path into an absolute URL against the site origin (idempotent for http URLs). */
function absolutize(url, base) {
  const v = (url ?? "").trim();
  if (!v) return v;
  if (/^https?:\/\//i.test(v)) return v;
  if (!base) return v;
  return base + (v.startsWith("/") ? v : `/${v}`);
}

/** Replaces a `<meta attr="key" content="…">` value, inserting it before </head> if absent. */
function setMetaTag(html, attr, key, value) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  if (re.test(html)) return html.replace(re, `$1${escapeHtml(value)}$2`);
  return html.replace("</head>", `    <meta ${attr}="${key}" content="${escapeHtml(value)}" />\n  </head>`);
}

/** Best-effort MIME type for a favicon link, derived from its file extension. */
function iconType(href) {
  const ext = (href.split(/[?#]/)[0].split(".").pop() ?? "").toLowerCase();
  return (
    {
      svg: "image/svg+xml",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
      gif: "image/gif",
      ico: "image/x-icon",
    }[ext] ?? ""
  );
}

/**
 * Upserts a `<link rel="…" href="…">`. Any existing tags for the same rel are
 * removed and a single fresh tag is inserted before </head> — index.html ships
 * without a favicon (the dashboard owns it), so insertion — not repointing — is
 * what makes the owner's uploaded icon visible to crawlers.
 */
function setLinkTag(html, rel, href, type) {
  const typeAttr = type ? ` type="${type}"` : "";
  const existing = new RegExp(`\\s*<link\\s+rel="${rel}"[^>]*?/?>`, "g");
  const out = html.replace(existing, "");
  return out.replace(
    "</head>",
    `    <link rel="${rel}" href="${escapeHtml(href)}"${typeAttr} />\n  </head>`,
  );
}

/**
 * The public origin (no trailing slash) used to rewrite the `localhost` URLs the
 * headless render bakes in. The client's <Seo> derives OG/canonical URLs from
 * `window.location.origin`, which during prerendering is the throwaway local
 * server — left as-is, every shared link would advertise `http://localhost:*`
 * and the social preview would never resolve. Prefers `PUBLIC_SITE_URL`, else
 * the `og:url` declared in the built index.html.
 */
function resolveSiteBase() {
  const env = process.env.PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (env) return env;
  try {
    const html = readFileSync(path.join(distDir, "index.html"), "utf8");
    const m = html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/);
    if (m) return m[1].replace(/\/$/, "");
  } catch {
    /* index.html not readable — fall through */
  }
  return "";
}

/**
 * Bakes the owner's SEO metadata (title, description, share image, favicon)
 * into `dist/index.html`. Social crawlers (WhatsApp, X, LinkedIn…) don't run
 * JavaScript, so tags set only on the client are invisible to them — this step
 * makes the dashboard's values visible without a running browser. Non-fatal.
 */
async function injectOwnerMeta(content) {
  const meta = content?.meta;
  if (!meta || typeof meta !== "object") return false;

  const indexFile = path.join(distDir, "index.html");
  let html = await readFile(indexFile, "utf8");
  const before = html;

  const ogUrlMatch = html.match(/<meta\s+property="og:url"\s+content="([^"]*)"/);
  const base =
    process.env.PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    (ogUrlMatch ? ogUrlMatch[1].replace(/\/$/, "") : "");

  const title = (meta.siteTitle ?? "").trim();
  const description = (meta.siteDescription ?? "").trim();
  const keywords = Array.isArray(meta.keywords) ? meta.keywords.filter(Boolean).join(", ") : "";
  const image = meta.ogImage ? absolutize(meta.ogImage, base) : "";
  const favicon = (meta.favicon ?? "").trim();

  if (title) {
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
    html = setMetaTag(html, "property", "og:title", title);
    html = setMetaTag(html, "name", "twitter:title", title);
    html = setMetaTag(html, "property", "og:image:alt", title);
    html = setMetaTag(html, "name", "twitter:image:alt", title);
  }
  if (description) {
    html = setMetaTag(html, "name", "description", description);
    html = setMetaTag(html, "property", "og:description", description);
    html = setMetaTag(html, "name", "twitter:description", description);
  }
  if (keywords) html = setMetaTag(html, "name", "keywords", keywords);
  if (image) {
    html = setMetaTag(html, "property", "og:image", image);
    html = setMetaTag(html, "name", "twitter:image", image);
  }
  if (favicon) {
    const iconHref = absolutize(favicon, base);
    html = setLinkTag(html, "icon", iconHref, iconType(iconHref));
    // iOS home-screen icons need a raster image — skip SVG favicons there.
    if (!/\.svg(\?|$)/i.test(iconHref)) {
      html = setLinkTag(html, "apple-touch-icon", iconHref, iconType(iconHref));
    }
  }

  if (html === before) return false;
  await writeFile(indexFile, html, "utf8");
  return true;
}

/** Minimal static file server with SPA fallback to index.html. */
function serveDist() {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? "/", `http://localhost:${port}`);
      let filePath = path.join(distDir, decodeURIComponent(url.pathname));
      try {
        const info = await stat(filePath);
        if (info.isDirectory()) filePath = path.join(filePath, "index.html");
      } catch {
        filePath = path.join(distDir, "index.html");
      }
      const body = await readFile(filePath);
      res.setHeader("content-type", MIME[path.extname(filePath)] ?? "application/octet-stream");
      res.end(body);
    } catch {
      res.statusCode = 404;
      res.end("Not found");
    }
  });
  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(port, () => resolve(server));
  });
}

async function prerender() {
  if (!existsSync(path.join(distDir, "index.html"))) {
    console.warn("[prerender] dist/index.html not found — run `vite build` first. Skipping.");
    return;
  }

  // Load the owner's saved content once — it drives both the SEO meta tags and
  // the SPA data script baked into index.html.
  const ownerContent = await loadOwnerContent();

  // Both injections are plain file writes and must run regardless of Chrome:
  // social crawlers read the static HTML, and the client reads
  // portfolio-content.js so the first paint already carries the owner's data —
  // no placeholder flash and no wait on the content API. Keeping them ahead of
  // the Chrome check lets a build environment without a Chrome binary (e.g. a
  // Vercel install with only puppeteer-core) still ship the owner's content.
  try {
    if (await injectOwnerMeta(ownerContent)) {
      console.log("[prerender] baked owner SEO meta (title, share image, favicon) into index.html.");
    }
  } catch (error) {
    console.warn(`[prerender] meta injection skipped: ${error?.message ?? error}`);
  }

  try {
    if (await injectOwnerContent(ownerContent)) {
      console.log(
        `[prerender] baked owner content (${Object.keys(ownerContent ?? {}).length} sections) into the build.`,
      );
    } else {
      console.log("[prerender] no owner content available — rendering bundled defaults.");
    }
  } catch (error) {
    console.warn(`[prerender] content injection skipped: ${error?.message ?? error}`);
  }

  const chrome = resolveChrome();
  if (!chrome) {
    console.warn(
      "[prerender] No Chrome/Chromium found — skipping route pre-rendering.\n" +
        "           Set PUPPETEER_EXECUTABLE_PATH to a Chrome binary to enable it.",
    );
    return;
  }

  const { routes } = JSON.parse(await readFile(routesPath, "utf8"));

  // Production origin used to rewrite the localhost URLs the client bakes in.
  const siteBase = resolveSiteBase();
  if (!siteBase) {
    console.warn(
      "[prerender] no site origin found (set PUBLIC_SITE_URL) — OG/canonical URLs may keep the local host.",
    );
  }

  server = await serveDist();
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });

    for (const route of routes) {
      const url = `http://localhost:${port}${route}`;
      await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 });
      // Let client-side data settle (content falls back to bundled defaults).
      await page.waitForSelector("#root > *", { timeout: 15000 }).catch(() => {});
      await sleep(400);

      let html = await page.content();
      // The prerendered markup replaces the noscript fallback.
      html = html.replace(/<noscript>[\s\S]*?<\/noscript>/g, "");
      // The client derives OG/canonical/absolute URLs from window.location, which
      // here is the local render server — swap it for the real production origin.
      if (siteBase) html = html.split(`http://localhost:${port}`).join(siteBase);

      const outDir = route === "/" ? distDir : path.join(distDir, route.slice(1));
      await mkdir(outDir, { recursive: true });
      await writeFile(path.join(outDir, "index.html"), html);
      console.log(`[prerender] ${route}`);
    }
  } finally {
    await browser.close().catch(() => {});
    if (server) await new Promise((r) => server.close(r));
  }

  console.log(`[prerender] Done — ${routes.length} routes rendered.`);
}

try {
  await prerender();
} catch (error) {
  console.warn(`[prerender] Skipped due to an error: ${error?.message ?? error}`);
  if (server) await new Promise((r) => server.close(r)).catch(() => {});
}
