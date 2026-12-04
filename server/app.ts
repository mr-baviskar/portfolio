import express, {
  type NextFunction,
  type Request,
  type Response,
  type Router,
} from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import path from "node:path";
import "./types.js";
import { env } from "./env.js";
import { clientIp, rateLimit } from "./rateLimit.js";
import {
  attachOwner,
  clearSessionCookie,
  createSessionToken,
  requireOwner,
  setSessionCookie,
  verifyPassword,
} from "./auth.js";
import { getAllContent, getContent, isDbHealthy, query, setContent } from "./db.js";
import { isEmailConfigured, sendContactEmail } from "./mailer.js";
import { robotsHandler, sitemapHandler } from "./seo.js";
import {
  MAX_UPLOAD_BYTES,
  contentSchemas,
  contactFormSchema,
  loginSchema,
  mediaSchema,
  sniffMime,
} from "./validators.js";
import { CONTENT_KEYS, type ContentKey } from "../src/content/types.js";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function issueList(err: { issues: { path: PropertyKey[]; message: string }[] }): string[] {
  return err.issues.map((i) => `${i.path.join(".") || "value"}: ${i.message}`);
}

/**
 * CSRF defence for cookie-authenticated mutations: require a custom header
 * (impossible to send cross-origin without a preflight we never allow) and,
 * when present, verify the Origin host matches the request host.
 */
function csrfGuard(req: Request, res: Response, next: NextFunction) {
  const xrw = req.get("x-requested-with");
  if (xrw !== "fetch" && xrw !== "XMLHttpRequest") {
    return res.status(403).json({ error: "Missing X-Requested-With header" });
  }
  const origin = req.get("origin");
  if (origin) {
    let host: string;
    try {
      host = new URL(origin).host;
    } catch {
      return res.status(403).json({ error: "Invalid origin" });
    }
    const allowed = new Set<string>();
    if (req.get("host")) allowed.add(req.get("host")!);
    if (env.allowedOrigin) {
      try {
        allowed.add(new URL(env.allowedOrigin).host);
      } catch {
        /* ignore malformed */
      }
    }
    if (!allowed.has(host)) return res.status(403).json({ error: "Origin not allowed" });
  }
  next();
}

export function createRouter(): Router {
  const router = express.Router();

  router.use(express.json({ limit: "8mb" }));
  router.use(cookieParser());
  router.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "same-origin" },
    }),
  );
  router.use(attachOwner);

  /* ---------------------------------------------------------------- public */

  router.get("/health", async (_req, res) => {
    const db = await isDbHealthy();
    res.status(db ? 200 : 503).json({ ok: db, db });
  });

  // SEO endpoints are served here so they work when the router is mounted at
  // /api (Vercel function) — vercel.json rewrites /sitemap.xml & /robots.txt.
  router.get("/sitemap.xml", sitemapHandler);
  router.get("/robots.txt", robotsHandler);

  router.get("/content", async (_req, res, next) => {
    try {
      res.json({ content: await getAllContent() });
    } catch (err) {
      next(err);
    }
  });

  router.get("/content/:key", async (req, res, next) => {
    const key = req.params.key as ContentKey;
    if (!CONTENT_KEYS.includes(key)) return res.status(404).json({ error: "Unknown key" });
    try {
      const value = await getContent(key);
      if (value === null) return res.status(404).json({ error: "Not found" });
      res.json({ key, value });
    } catch (err) {
      next(err);
    }
  });

  router.get("/media/:id", async (req, res, next) => {
    const id = String(req.params.id);
    if (!UUID_RE.test(id)) return res.status(400).json({ error: "Invalid id" });
    try {
      const { rows } = await query<{ mime: string; bytes: Buffer; filename: string }>(
        "select mime, bytes, filename from media where id = $1",
        [id],
      );
      const row = rows[0];
      if (!row) return res.status(404).json({ error: "Not found" });
      res.setHeader("Content-Type", row.mime);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.setHeader("Content-Disposition", "inline");
      res.send(row.bytes);
    } catch (err) {
      next(err);
    }
  });

  /* ------------------------------------------------------------------ auth */

  router.post("/auth/login", async (req, res, next) => {
    try {
      const ip = clientIp(req);
      const allowed = await rateLimit(`login:${ip}`, 8, 15 * 60 * 1000);
      if (!allowed) {
        return res.status(429).json({ error: "Too many attempts. Try again later." });
      }
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) return res.status(422).json({ error: "Password required" });

      const ok = await verifyPassword(parsed.data.password);
      if (!ok) return res.status(401).json({ error: "Invalid credentials" });

      const token = await createSessionToken();
      setSessionCookie(res, token);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.post("/auth/logout", (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  router.get("/auth/me", (req, res) => {
    res.json({ authenticated: Boolean(req.isOwner) });
  });

  /* ----------------------------------------------------------------- admin */

  router.put("/admin/content/:key", requireOwner, csrfGuard, async (req, res, next) => {
    const key = req.params.key as ContentKey;
    const schema = contentSchemas[key];
    if (!schema) return res.status(404).json({ error: "Unknown content key" });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({ error: "Validation failed", issues: issueList(parsed.error as never) });
    }
    try {
      await setContent(key, parsed.data as never);
      res.json({ ok: true, key });
    } catch (err) {
      next(err);
    }
  });

  router.post("/admin/media", requireOwner, csrfGuard, async (req, res, next) => {
    const parsed = mediaSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({ error: "Validation failed", issues: issueList(parsed.error as never) });
    }
    try {
      const buf = Buffer.from(parsed.data.dataBase64, "base64");
      if (!buf.length) return res.status(422).json({ error: "Empty file" });
      if (buf.length > MAX_UPLOAD_BYTES) {
        return res.status(413).json({ error: `File exceeds ${MAX_UPLOAD_BYTES / 1024 / 1024}MB limit` });
      }
      const sniffed = sniffMime(buf);
      if (sniffed !== parsed.data.mime) {
        return res.status(415).json({ error: "File content does not match its declared type" });
      }
      const { rows } = await query<{ id: string }>(
        `insert into media (filename, mime, size, bytes) values ($1, $2, $3, $4) returning id`,
        [parsed.data.filename, parsed.data.mime, buf.length, buf],
      );
      const id = rows[0].id;
      res.status(201).json({ ok: true, id, url: `/api/media/${id}`, mime: sniffed, size: buf.length });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/admin/media/:id", requireOwner, csrfGuard, async (req, res, next) => {
    const id = String(req.params.id);
    if (!UUID_RE.test(id)) return res.status(400).json({ error: "Invalid id" });
    try {
      await query("delete from media where id = $1", [id]);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  /* ---------------------------------------------------------------- contact */

  router.post("/contact", async (req, res, next) => {
    try {
      // Honeypot: bots fill hidden fields. Accept silently, store nothing.
      if (typeof req.body?.company === "string" && req.body.company.trim() !== "") {
        return res.json({ ok: true, emailed: false });
      }
      const parsed = contactFormSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(422).json({ error: "Validation failed", issues: issueList(parsed.error as never) });
      }
      const ip = clientIp(req);
      const allowed = await rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000);
      if (!allowed) {
        return res.status(429).json({ error: "Too many messages. Please try again later." });
      }

      await query(
        "insert into messages (name, email, message, ip, user_agent) values ($1, $2, $3, $4, $5)",
        [parsed.data.name, parsed.data.email, parsed.data.message, ip, req.get("user-agent") ?? null],
      );

      let emailed = false;
      try {
        emailed = await sendContactEmail(parsed.data);
      } catch {
        emailed = false;
      }
      res.json({ ok: true, emailed });
    } catch (err) {
      next(err);
    }
  });

  /* ------------------------------------------------------------- fallbacks */

  router.use((_req, res) => res.status(404).json({ error: "Not found" }));

  router.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    // eslint-disable-next-line no-console
    console.error("[api] error:", err.message);
    const message = env.isProd ? "Internal server error" : err.message;
    res.status(500).json({ error: message });
  });

  return router;
}

export interface CreateAppOptions {
  /** Directory of the built SPA to serve (standalone / local production runs). */
  siteDir?: string;
}

export function createApp(opts: CreateAppOptions = {}) {
  const app = express();
  app.set("trust proxy", true);
  app.disable("x-powered-by");

  app.use("/api", createRouter());

  // Root-level SEO files for self-hosted / standalone deployments.
  app.get("/sitemap.xml", sitemapHandler);
  app.get("/robots.txt", robotsHandler);

  if (opts.siteDir) {
    // `redirect: false` keeps a directory from shadowing a same-named SPA
    // route (e.g. /projects) with a 301 to a trailing slash.
    app.use(express.static(opts.siteDir, { index: false, redirect: false }));
    app.use((req, res, next) => {
      if (req.method !== "GET" || req.path.startsWith("/api")) return next();
      res.sendFile(path.join(opts.siteDir!, "index.html"));
    });
  }

  return app;
}

export const emailConfigured = isEmailConfigured;
