# Deployment

Portfolio 2.0 deploys as a **static SPA on Vercel** plus **one serverless API function**, backed
by a **hosted PostgreSQL** database (Neon recommended). A self-hosted mode is also documented.

---

## 1. Deploy to Vercel + Neon (recommended)

### 1.1 Create the database (Neon)

1. Sign up at <https://neon.tech> and create a project (any region close to you).
2. Copy the **pooled** connection string (it looks like
   `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/dbname?sslmode=require`).
3. Keep it for step 1.3. TLS is detected automatically for non-local hosts.

### 1.2 Import the repo into Vercel

1. In Vercel, **Add New → Project → Import** `yashbaviskar15/portfolio`.
2. Vercel may guess "Next.js". **`vercel.json` forces the correct preset**, so leave the
   detected framework alone — the file sets:

   ```json
   {
     "framework": "vite",
     "installCommand": "npm ci",
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "rewrites": [{ "source": "/((?!api/).*)", "destination": "/index.html" }]
   }
   ```

   The rewrite sends every non-`/api` path to the SPA while leaving `/api/*` for the serverless
   function (`api/[...path].ts`). This is what fixes 404s on `/projects`, `/blogs`, `/resume`
   and `/admin` on hard refresh.

### 1.3 Set environment variables

Vercel → Project → **Settings → Environment Variables** (Production + Preview):

| Key | Value |
|---|---|
| `DATABASE_URL` | Neon pooled connection string |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `ADMIN_PASSWORD_HASH` | *(optional)* output of `npm run hash-password -- "…"` — omit if you store the password in the database (see §1.5) |
| `PUBLIC_SITE_URL` | `https://your-domain.com` |
| `ALLOWED_ORIGIN` | `https://your-domain.com` (needed only if the API is called from a different origin) |
| `CONTACT_EMAIL` | where contact messages are delivered (optional) |
| `RESEND_API_KEY` | Resend API key (optional — see §3) |
| `RESEND_FROM` | verified sender, e.g. `Yash Portfolio <no-reply@your-domain.com>` (optional) |

Only `DATABASE_URL` and `SESSION_SECRET` are strictly required. Do **not** set
`ADMIN_PASSWORD`; the plaintext fallback is development-only.

### 1.4 Run migrations against the hosted database

Once, from your machine (pointing at the production `DATABASE_URL`):

```bash
DATABASE_URL="postgresql://…neon.tech/…?sslmode=require" npm run db:setup
```

This creates the tables and seeds the initial content. Re-running is safe — it never overwrites
edited content.

### 1.5 Set the admin password

The admin password can live in **either** place — the database takes priority, so pick one:

**Option A — in the database (recommended; rotate without redeploying).** After migrations:

```bash
DATABASE_URL="postgresql://…neon.tech/…?sslmode=require" npm run set-password -- "your-strong-password"
```

Or run this in the Neon **SQL editor**, pasting a bcrypt hash from
`npm run hash-password -- "your-strong-password"`:

```sql
insert into admin_credentials (id, password_hash, updated_at)
values (1, '$2b$12$…your bcrypt hash…', now())
on conflict (id) do update
  set password_hash = excluded.password_hash, updated_at = now();
```

**Option B — in the environment.** Set `ADMIN_PASSWORD_HASH` (see §1.3).

With Option A you need only `DATABASE_URL` and `SESSION_SECRET` in Vercel, and changing the
password takes effect immediately with no redeploy. Only the bcrypt hash is ever stored.

### 1.6 Deploy

Trigger a deployment (push to `main`, or **Deploy** in the dashboard). Build runs
`npm run build` and publishes `dist/` plus the `api/` function.

### 1.7 Custom domain

Add your domain in **Settings → Domains**, then set `PUBLIC_SITE_URL` and `ALLOWED_ORIGIN` to
the final `https://` URL and redeploy. Per-route canonical/OG tags are derived from it.

---

## 2. Post-deploy verification

```bash
# API healthy + DB reachable
curl -s https://your-domain.com/api/health
# → {"ok":true,"db":true}

# public content loads
curl -s https://your-domain.com/api/content | head -c 200

# SPA deep link serves HTML (not 404)
curl -s -o /dev/null -w '%{http_code}\n' https://your-domain.com/projects   # → 200
```

Then in a browser: open `/admin`, log in, edit a field, **Save**, and confirm the change on the
public site after a refresh. Attempt a write while logged out (or via `curl` without the session
cookie) and confirm it returns `401`.

---

## 3. Contact email (optional external service)

The contact form **always persists** submissions to the `messages` table. To also receive an
email notification, configure [Resend](https://resend.com):

1. Create a Resend account and verify a sending domain (or use their test sender).
2. Create an API key.
3. Set `RESEND_API_KEY` and `RESEND_FROM` (and optionally `CONTACT_EMAIL`) in the environment.
4. Redeploy.

`POST /api/contact` returns `{ "ok": true, "emailed": true|false }` — `emailed:false` simply
means email isn't configured (or the send failed); the message is still stored and rate-limited.

Without these variables the form works and stores messages; it just won't email you. This is
documented behaviour, not a fake success.

---

## 4. Self-hosting (VPS / Docker / any Node host)

The standalone server serves both the static build and the API on one port:

```bash
npm ci
npm run build
NODE_ENV=production \
  DATABASE_URL="postgresql://…" \
  SESSION_SECRET="…" \
  ADMIN_PASSWORD_HASH="…" \
  PORT=8080 \
  npm run start
```

Put a TLS-terminating reverse proxy (Nginx/Caddy) in front. Because the session cookie is
`Secure` in production, the site **must** be served over HTTPS for login to work.

Notes:

- The server serves `dist/` with an SPA fallback, so deep links work without extra config.
- `trust proxy` is enabled, so `x-forwarded-for` drives rate limiting and the client IP.
- Run migrations once with `npm run db:setup` against the production database.
- Set the admin password with `npm run set-password -- "…"` (stored in the database), or via
  `ADMIN_PASSWORD_HASH` in the environment. Either works; the database takes priority.

---

## 5. Other static hosts

The frontend is a static SPA, but the `/api/*` routes need a Node runtime (the Vercel
function, or `npm run start`). On hosts without serverless functions, run the standalone server
behind the host's proxy, or deploy the API separately and set `ALLOWED_ORIGIN` to the frontend
origin.

If you serve only the static `dist/` (no API), add a history fallback so deep links resolve to
`index.html`:

- **Netlify / Cloudflare Pages:** output directory `dist`, and a rewrite `/* → /index.html 200`.
- **Nginx:** `try_files $uri /index.html;`

---

## 6. PWA notes

`public/manifest.webmanifest`, `public/sw.js` and `public/icons/*` are shipped with the build.
The service worker is registered **only in production** and never caches `/api/` responses, so
content changes are always fresh. `vercel.json` sends `Cache-Control: no-cache` for `/sw.js` so
updates are detected; an "Update available" prompt lets visitors apply a new version.

---

## 7. Rolling back

Vercel keeps every deployment — use **Deployments → … → Promote to Production** on a previous
one. Database changes are additive and idempotent, so a code rollback does not require a schema
rollback.
