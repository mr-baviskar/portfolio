# Yash Baviskar — Portfolio 2.0

An original personal portfolio for **Yash Baviskar** — *Junior Cloud Support Engineer |
Aspiring Cloud & DevOps Engineer*.

The site is a dark-first **cloud-console / terminal** experience: monospace status labels,
a live terminal prompt, HUD-style panels and scanline textures — built to communicate cloud
engineering, DevOps, Linux administration, AWS infrastructure and automation.

It is **content-driven**: every visitor-facing string, link, project, skill and theme value
is stored in PostgreSQL and edited through a private owner-only dashboard at **`/admin`**.
No source edits are needed to change the site.

> **Originality:** This is an original design system. No template, theme or reference site's
> code, branding, assets or layout has been copied. The visual language was designed from
> scratch for this portfolio.

---

## 1. Highlights

- **Original design system** — HSL CSS-variable tokens, cloud-console identity, custom
  typography pairing, cursor-proximity glow, terminal motifs. No template look.
- **Owner-only admin dashboard** (`/admin`) — secure, server-authorized CRUD for profile,
  experience, projects, skills, theme/section layout, metadata, posts, contact and footer.
- **Live content management** — dashboard edits hit the API, persist to Postgres, and appear
  on the public site immediately (and after a refresh).
- **Secure by design** — bcrypt password hash in env, signed HttpOnly session cookie,
  server-side ownership checks on every mutation, CSRF guard, DB-backed rate limiting,
  magic-byte upload validation, strict security headers.
- **Fully responsive** — 320 px → ultra-wide, touch-friendly nav, no horizontal overflow,
  adaptive typography.
- **PWA** — installable, web app manifest, icons, service worker, offline fallback and an
  "update available" prompt.
- **Accessible & SEO-ready** — semantic HTML, keyboard navigation, reduced-motion support,
  per-route title/description/canonical/OpenGraph.

---

## 2. Stack

| Layer | Choice |
|---|---|
| Build | Vite 5 |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS v3 + HSL CSS-variable design tokens |
| Motion | Framer Motion |
| Routing | react-router-dom 6 (SPA) |
| API | Express 5 router (shared across dev / serverless / standalone) |
| Database | PostgreSQL (`pg`), JSONB content documents |
| Auth | bcryptjs password hash + `jose` HS256 JWT session cookie |
| Validation | Zod |
| Hardening | helmet, cookie-parser, DB-backed rate limiting |
| Hosting | Vercel (static SPA + one serverless API function) |

---

## 3. Quick start

```bash
npm install
cp .env.example .env          # then fill in DATABASE_URL (admin password: see below)

createdb yash_portfolio       # or point DATABASE_URL at Neon (see docs/DEPLOYMENT.md)
npm run db:setup              # runs migrations + seeds default content

npm run dev                   # http://localhost:5173  (SPA + /api on one origin)
```

Full instructions: **[docs/INSTALLATION.md](docs/INSTALLATION.md)**.

### Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Vite dev server with the Express API mounted at `/api` |
| `npm run build` | Refresh GitHub commits → type-check → production bundle into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run start` | Standalone Node server (serves `dist/` + `/api`) — for self-hosting |
| `npm run db:migrate` | Apply `migrations/*.sql` (idempotent) |
| `npm run db:seed` | Migrate + insert any missing content defaults (never overwrites edits) |
| `npm run db:setup` | Alias of `db:seed` |
| `npm run hash-password -- "…"` | Print an `ADMIN_PASSWORD_HASH` (bcrypt) |
| `npm run set-password -- "…"` | Set/rotate the admin password in the database |
| `npm run lint` | `tsc --noEmit` type-check |

---

## 4. Admin dashboard (`/admin`)

Open `/admin` and sign in with your owner password. The dashboard has six tabs:

- **Profile** — name, wordmark, roles, taglines, location, email, avatar, résumé path, bio
  paragraphs, social links.
- **Experience** — companies, positions, responsibilities, dates, tags (add / edit /
  delete / reorder).
- **Projects** — title, slug, descriptions, tags, GitHub & live links, screenshot uploads,
  ordering.
- **Skills** — categories and items with icons (add / edit / delete / reorder).
- **Settings** — default theme, accent + glow colours, section visibility & order, footer note.
- **Content** — SEO metadata, contact block, footer, blog posts, education, journey.

Every save is validated on the server, written to Postgres and reflected on the public site.
Uploaded images are served from `/api/media/:id`.

> Only the authenticated owner can write. Public visitors can read but never mutate.
> See **[docs/SECURITY.md](docs/SECURITY.md)** for the full threat model.

---

## 5. Architecture

```
Browser (React SPA)
   │  GET  /api/content            → public, no auth
   │  POST /api/auth/login         → sets HttpOnly session cookie
   │  PUT  /api/admin/content/:key → requireOwner + CSRF guard + Zod
   │  POST /api/admin/media        → requireOwner + CSRF guard + magic-byte check
   ▼
Express router (server/app.ts)
   ├─ dev        : mounted by Vite middleware at /api
   ├─ production : api/[...path].ts  → Vercel serverless function
   └─ self-host  : server/index.ts   → serves dist/ + /api
   ▼
PostgreSQL  (content · media · messages · rate_events)
```

One shared router (`createRouter()`) is reused by all three runtimes, so behaviour is
identical in development, on Vercel and when self-hosted.

**Content model:** each section is a single JSONB document in the `content` table
(`meta, profile, settings, experience, projects, skills, education, journey, posts,
contact, footer`). The SPA loads all of it once via `GET /api/content` and renders from a
`ContentProvider` context.

---

## 6. Project structure

```
yash-portfolio/
├── api/[...path].ts            # Vercel serverless entry point (all of /api/*)
├── migrations/00*.sql          # schema: content, media, messages, rate_events, admin_credentials
├── server/                     # Express router + db + auth + validation + mailer
│   ├── app.ts  db.ts  auth.ts  env.ts  validators.ts
│   ├── rateLimit.ts  mailer.ts  migrate.ts  seed.ts  setPassword.ts  index.ts
├── public/                     # favicon, manifest, sw.js, offline.html, icons, shots/
├── src/
│   ├── admin/                  # owner-only dashboard (lazy-loaded route)
│   ├── components/             # layout · sections · ui · Seo
│   ├── content/                # default content, types, ContentProvider
│   ├── pages/                  # Home, Projects, Blogs, Resume, NotFound
│   ├── hooks/useTheme.tsx
│   └── lib/api.ts              # typed fetch client for the API
├── scripts/                    # fetch-commits.mjs, hash-password.mjs
├── docs/                       # SECURITY · INSTALLATION · DEPLOYMENT (+ design notes)
├── vercel.json
└── vite.config.ts
```

---

## 7. Content ownership

Everything visible to visitors is data, not code. To change the site:

1. Go to `/admin` → sign in.
2. Edit a section → **Save**.
3. Refresh the public site — the change is live.

Replace the placeholder avatar and résumé from the **Profile** tab (uploads are stored in
the database and served via `/api/media/:id`).

---

## 8. Documentation

- **[docs/INSTALLATION.md](docs/INSTALLATION.md)** — local setup, env vars, database, scripts.
- **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** — Vercel + Neon, self-hosting, contact email.
- **[docs/SECURITY.md](docs/SECURITY.md)** — auth model, authorization, hardening, threat model.
- `docs/DESIGN.md`, `STRUCTURE.md`, `COMPONENTS.md`, `ANIMATIONS.md`, `RESPONSIVE.md`,
  `CONTENT.md`, `IMPLEMENTATION.md` — v1 design-exploration notes retained for reference;
  v2 implementation details live in the guides above and in `server/` / `src/`.

---

## 9. Verified

- `npm run build` — type-checks and bundles cleanly (code-split; no chunk > 500 kB).
- API end-to-end suite (26 checks) passes: health, public content, login 401→200, session
  cookie, `/auth/me`, unauthorized write → 401, missing CSRF header → 403, invalid payload →
  422, content round-trip persisted in Postgres, upload magic-byte mismatch → 415, valid
  upload → 201, unauthenticated upload → 401, media delete + 404 + bad-id 400, contact
  200/422, logout and post-logout write → 401.
- SPA deep links (`/`, `/projects`, `/blogs`, `/resume`, unknown) all serve the app (200 HTML).
- PWA assets served: manifest, service worker, offline page, icons.
