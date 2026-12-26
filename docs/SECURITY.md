# Security

This document describes the authentication, authorization, hardening and data-protection
model of Portfolio 2.0, plus how to rotate credentials and report an issue.

---

## 1. Threat model

| Asset | Who may read | Who may write |
|---|---|---|
| Public content (`/api/content`) | Anyone | **Owner only** |
| Media (`/api/media/:id`) | Anyone | **Owner only** |
| Admin mutations (`/api/admin/*`) | — | **Owner only** |
| Contact submissions (`POST /api/contact`) | Owner (in DB + email) | Anyone, rate-limited |
| Owner session cookie | Browser only (HttpOnly) | Server only |

The core requirement: **visitors can view the portfolio and use public features, but only the
owner can modify anything.** This is enforced on the server, not by hiding UI.

---

## 2. Authentication

- The owner signs in at `/admin` with a **password**.
- Only a **bcrypt hash** is ever stored (cost factor 12) — the plaintext password is never
  stored, logged or shipped to the client. The hash is read from, in order:
  1. the **`admin_credentials`** table (single row) — set with
     `npm run set-password -- "your-strong-passphrase"`, or plain SQL (see DEPLOYMENT.md §1.5);
  2. the **`ADMIN_PASSWORD_HASH`** environment variable (fallback when no DB row exists).
- Generate a hash for either method with:

  ```bash
  npm run hash-password -- "your-strong-passphrase"
  ```

- On success the server issues a **session token**: a JWT signed with `SESSION_SECRET`
  (HS256, `jose`), subject `owner`, 7-day expiry.
- The token is delivered in an **HttpOnly, `SameSite=Strict`, `Secure` (in production)**
  cookie named `yb_session` with a 7-day `max-age`. Because it is HttpOnly, JavaScript cannot
  read it, which removes the main XSS token-theft vector.
- Passwords are compared in constant time (`bcrypt.compare`, or a constant-time equality for
  the development-only plaintext fallback).
- **Login is rate-limited**: 8 attempts per IP per 15 minutes (HTTP 429 beyond that).

There is intentionally no self-service registration and no password reset endpoint — the owner
is a single identity. Rotate by updating the `admin_credentials` row (or `ADMIN_PASSWORD_HASH`).

---

## 3. Authorization

- Every mutating route is wrapped in `requireOwner`, which rejects any request whose session
  cookie is missing or invalid with **401 Unauthorized**.
- Protected routes:
  - `PUT  /api/admin/content/:key`
  - `POST /api/admin/media`
  - `DELETE /api/admin/media/:id`
- Ownership is resolved server-side from the signed cookie (`attachOwner` → `req.isOwner`).
  The client cannot assert its own identity; there is no "isAdmin" flag the client controls.
- Public read routes (`GET /api/content`, `GET /api/content/:key`, `GET /api/media/:id`) and
  `POST /api/contact` deliberately require no authentication.
- Unknown `/api/*` paths return `404`; unhandled errors return a generic message in
  production (no stack traces leaked).

---

## 4. CSRF

Cookie-authenticated mutations are protected by a **double check**:

1. **Custom header required** — `X-Requested-With: fetch` (or `XMLHttpRequest`). A
   cross-origin form or simple request cannot set this header without triggering a CORS
   preflight that the API never approves. Missing header → **403**.
2. **Origin allow-list** — when an `Origin` header is present, its host must match the
   request host or `ALLOWED_ORIGIN`. Otherwise → **403**.

Combined with `SameSite=Strict` cookies, this blocks cross-site request forgery.

---

## 5. Input validation & sanitisation

- All request bodies are validated with **Zod** schemas before use.
  - Content writes: one schema per content key (`server/validators.ts`), with length limits on
    every field, URL/email format checks and HSL colour format checks for theme values.
  - Login: password required, length-capped.
  - Contact: name/email/message required with limits; a hidden `company` **honeypot** field
    silently accepts and discards bot submissions.
  - Media: `mime` must be in an allow-list; filename and payload validated.
- Invalid payloads return **422** with a field-level issue list; nothing is written.
- React renders all content as text (no `dangerouslySetInnerHTML`), so stored values cannot
  inject script — this mitigates stored XSS.

---

## 6. File uploads

- Uploads are sent as base64 and validated server-side:
  - **Allow-list** of MIME types: PNG, JPEG, WebP, GIF, PDF.
  - **Magic-byte sniffing** (`sniffMime`) — the byte signature must match the declared MIME.
    A spoofed `Content-Type` is rejected with **415**.
  - **Size limit** 3 MB (HTTP 413 beyond that).
- Files are stored in the `media` table and served read-only from `/api/media/:id` with an
  explicit `Content-Type` and `Content-Disposition: inline`. IDs are validated as UUIDs; an
  invalid id returns 400, a missing one 404.
- No original filename is used for paths or shell access (no path traversal, no execution).

---

## 7. Transport & headers

Applied by `helmet` on the API and by `vercel.json` on the static site:

- `Content-Security-Policy` — `default-src 'self'`; scripts only from self; no framing
  (`frame-ancestors 'none'`); `object-src 'self'`; `form-action 'self'`.
- `Strict-Transport-Security` — 2 years, `includeSubDomains`, `preload`.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` (clickjacking)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` — camera/microphone/geolocation disabled.
- `X-Powered-By` is disabled on the API.

---

## 8. Rate limiting

A **database-backed** limiter (`rateLimit`) survives serverless cold starts (in-memory
counters do not) and deletes its own expired rows.

| Bucket | Limit |
|---|---|
| Login (`login:<ip>`) | 8 per 15 min |
| Contact (`contact:<ip>`) | 5 per hour |

Client IP is taken from `x-forwarded-for` (set by Vercel) with a fallback to the socket IP.

---

## 9. Secrets & configuration

- Secrets live **only** in environment variables (`.env` locally, Vercel project settings in
  production). `.env` is gitignored; `.env.example` documents the required keys with no values.
- Production **refuses to start** unless `SESSION_SECRET` is set (`server/env.ts` validation),
  preventing an insecure deploy. The admin password may come from the database instead, so
  `ADMIN_PASSWORD_HASH` is optional.
- `SESSION_SECRET` should be at least 32 random bytes: `openssl rand -hex 32`.
- The database connection uses TLS for non-local hosts; locally it connects in plaintext.
- Contact email uses a server-side API key (`RESEND_API_KEY`) that is never exposed to the
  browser.

### Rotation checklist

1. Change the admin password — `npm run set-password -- "new-passphrase"` (updates the
   `admin_credentials` row), or set `ADMIN_PASSWORD_HASH`. Existing sessions stay valid until
   their cookie expires.
2. Rotate `SESSION_SECRET` → **all** sessions become invalid immediately.
3. Rotate `RESEND_API_KEY` at the email provider if it may have leaked.
4. Rotate the database password and update `DATABASE_URL`.

---

## 10. Dependency advisories

`npm audit` currently reports advisories **only in build/dev-time tooling** — transitive
packages of `@vercel/node`, `vite`/`esbuild`, `glob` and `tar`. None of these are part of the
shipped browser bundle or the runtime request path (which uses Express, `pg`, `jose`,
`bcryptjs`, `zod`, `helmet`, `cookie-parser`). The `npm audit fix --force` remedy would
introduce breaking major upgrades (`vite@8`, `@vercel/node@4`) for issues with no runtime
exposure, so it is intentionally deferred. Re-evaluate on the next major upgrade cycle.

---

## 11. Reporting

This is a personal portfolio. For a security concern, contact the owner via the site's contact
form or `https://github.com/yashbaviskar15`. Please do not open public issues for
vulnerabilities.
