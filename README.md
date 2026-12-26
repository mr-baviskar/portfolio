# Yash Baviskar - Portfolio

An original personal portfolio for **Yash Baviskar** - *Aspiring DevOps Engineer*.

The site is a **light-first, near-monochrome "editorial" experience**: a clean `#FCFCFD`
canvas, floating white cards, hairline cool-gray borders, Space Grotesk headings with an
Averia Serif Libre display face, JetBrains Mono meta labels, an animated contour-line
backdrop and a pointer-follow glow. A dark theme is included and the default follows the
visitor's system preference.

> **Originality:** This is an original design system. No template, theme or reference site's
> code, branding, assets or layout has been copied. The visual language was designed from
> scratch for this portfolio.

---

## Highlights

- **Distinct design system** — HSL CSS-variable tokens, an editorial near-monochrome
  identity, custom typography pairing, a marching-squares contour backdrop, pointer glow
  and cursor-aware surfaces.
- **Styled media viewer** (`/media/:id`) — uploaded files open in an on-brand viewer with a
  filename toolbar, copy/download actions, and click-to-zoom + drag-to-pan instead of the
  browser's bare file view.
- **Command palette** — press **⌘ / Ctrl + K** to jump to any section, page or action.
- **Fully responsive** — 320 px → ultra-wide, touch-friendly, adaptive typography.
- **PWA** — installable, with an app manifest, icons, service worker, offline fallback and
  an "update available" prompt.
- **Accessible & SEO-ready** — semantic HTML, keyboard navigation, reduced-motion support,
  per-route title/description/canonical/OpenGraph, and a generated sitemap.

---

## Stack

| Layer | Choice |
|---|---|
| UI | React 18 + TypeScript |
| Build | Vite 5 |
| Styling | Tailwind CSS v3 + HSL CSS-variable design tokens |
| Motion | Framer Motion |
| Routing | react-router-dom 6 (code-split routes) |

---

## Pages / routes

| Route | Page |
|---|---|
| `/` | Home — Hero, About, Experience, Tech stack, Projects, Certifications, Contact |
| `/about` | About — bio, education, certifications, journey, GitHub activity |
| `/experience` | Experience |
| `/skills` | Skills |
| `/projects` | Projects index |
| `/projects/:slug` | Project case study |
| `/blogs` | Blog index |
| `/blogs/:slug` | Blog post |
| `/resume` | Résumé preview + download |
| `/media/:id` | Styled media viewer for an uploaded file |
| `/contact` | Contact |

---

## Media viewer

Uploaded files open at `/media/:id` in a viewer built from the same design tokens as the
rest of the site — a toolbar with the filename and copy/download actions, and a bottom bar
with zoom controls. Click the image to zoom toward the point clicked, drag to pan while
zoomed, and press **Esc** to reset.
