# Installation

How to run Portfolio 2.0 locally: prerequisites, environment variables, database setup and
day-to-day commands.

---

## 1. Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | 20.12+ (or 22 LTS) | uses `process.loadEnvFile` and global `fetch` |
| npm | 9+ | ships with Node |
| PostgreSQL | 14+ | local server, or a hosted URL (Neon/Supabase) |

---

## 2. Install dependencies

```bash
cd yash-portfolio
npm install
```

---

## 3. Environment variables

Copy the template and fill it in:

```bash
cp .env.example .env
```

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | **yes** | Postgres connection string |
| `ADMIN_PASSWORD_HASH` | optional | bcrypt hash of the owner password (alternative to storing it in the DB) |
| `SESSION_SECRET` | **yes (production)** | signs the session cookie (≥ 32 random bytes) |
| `ADMIN_PASSWORD` | dev only | plaintext fallback so you can log in during development |
| `PUBLIC_SITE_URL` | optional | canonical URL used for SEO/OpenGraph |
| `ALLOWED_ORIGIN` | optional | extra origin allowed to call the API |
| `CONTACT_EMAIL` | optional | where contact notifications are delivered |
| `RESEND_API_KEY` | optional | enables contact email via Resend |
| `RESEND_FROM` | optional | verified sender, e.g. `"Yash <no-reply@domain>"` |
| `PORT` | optional | standalone server port (default `8787`) |

Generate the two secrets:

```bash
# session secret
openssl rand -hex 32

# password hash (prompts you to pick ≥ 8 chars)
npm run hash-password -- "your-strong-passphrase"
```

In **development** you may skip the hash and set `ADMIN_PASSWORD=…` instead; the server warns
and uses a constant-time plaintext comparison. This fallback is **disabled in production**.

### Setting the admin password

The password can live in the **database** instead of the environment (it takes priority):

```bash
npm run set-password -- "your-strong-passphrase"   # hashes + stores it in admin_credentials
```

Or run this SQL in your Postgres/Neon console, using a hash from `npm run hash-password`:

```sql
insert into admin_credentials (id, password_hash, updated_at)
values (1, '$2b$12$…bcrypt hash…', now())
on conflict (id) do update
  set password_hash = excluded.password_hash, updated_at = now();
```

If neither a DB row nor `ADMIN_PASSWORD_HASH` exists, login returns 401.

---

## 4. Database

### Option A — local PostgreSQL

```bash
createdb yash_portfolio
# .env:
# DATABASE_URL=postgresql://<user>:<pass>@127.0.0.1:5432/yash_portfolio
npm run db:setup
```

`db:setup` runs `migrations/*.sql` (idempotent) and seeds any missing content defaults. It
**never overwrites** content you have already edited in the dashboard.

### Option B — hosted PostgreSQL (Neon, Supabase, …)

Create a database, copy its connection string into `DATABASE_URL`, then run `npm run db:setup`.
Hosted connections use TLS automatically (detected from the URL).

Schema created:

| Table | Contents |
|---|---|
| `content` | one JSONB document per section (key = section id) |
| `media` | uploaded images/PDFs (bytes + mime) |
| `messages` | contact-form submissions |
| `rate_events` | rate-limit bookkeeping |

---

## 5. Run

```bash
npm run dev        # http://localhost:5173 — SPA + /api on one origin
```

Open the site, then visit **`/admin`** and sign in with your owner password. Edit a section,
save, and refresh the public site to see it live.

---

## 6. Production build

```bash
npm run build      # fetch commits → tsc --noEmit → vite build → dist/
npm run start      # serve dist/ + /api on http://localhost:8787 (self-host)
```

Or `npm run preview` to preview the static build (frontend only — the API needs
`npm run start` or the Vercel runtime).

---

## 7. Commands reference

```bash
npm run dev            # dev server (SPA + API)
npm run build          # production bundle
npm run preview        # preview static build
npm run start          # standalone Node server (dist + API)
npm run db:migrate     # apply migrations
npm run db:seed        # migrate + seed missing defaults
npm run db:setup       # alias of db:seed
npm run hash-password -- "…"
npm run set-password -- "…"   # set the admin password in the database
npm run fetch:commits  # refresh GitHub commit snapshot (also runs on build)
npm run lint           # tsc --noEmit
```

`npm run build` runs `prebuild` → `scripts/fetch-commits.mjs`, which fetches real monthly
public-commit counts from GitHub and writes `src/data/github-commits.json`. Set `GITHUB_TOKEN`
in the environment for a higher rate limit. If the fetch fails (offline / rate-limited), the
committed snapshot is kept and the build still succeeds.

---

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| `DATABASE_URL is required` | `.env` missing or not loaded — run commands from the project root |
| `Missing required production environment variables` | set `SESSION_SECRET`, or run with `NODE_ENV=development` |
| `npm run dev` shows API `503` | Postgres is not reachable — check `DATABASE_URL` and that the server is running |
| `/admin` login always 401 | no password configured (DB row or `ADMIN_PASSWORD_HASH`), or it doesn't match — set it with `npm run set-password -- "…"` and restart |
| Contact form returns `emailed:false` | expected when Resend isn't configured — the message is still stored in `messages` |
| Changed content but the site looks stale | hard-refresh; the browser caches `/api/content` briefly |

---

## 9. Next steps

- Deploy: **[DEPLOYMENT.md](DEPLOYMENT.md)**
- Security model: **[SECURITY.md](SECURITY.md)**
