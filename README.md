# Yash Baviskar — Personal Portfolio

A faithful recreation of the visual design language, layout and interaction patterns of
[thanas.dev](https://thanas.dev/), rebuilt as my own portfolio. The reference's structure,
spacing, typography and motion were reproduced from the *rendered* site (computed styles),
not guessed — while all identity, content, colours-by-token and links are my own.

> **Design reference:** `https://thanas.dev/` — only its design system, layout and behaviour
> are replicated. No personal text, private assets or branding of the original owner are used.

---

## 1. Stack

| Layer | Choice |
|---|---|
| Build tool | Vite 5 |
| UI | React 18 + TypeScript |
| Styling | Tailwind CSS v3 + HSL CSS-variable design tokens |
| Animation | Framer Motion |
| Routing | react-router-dom 6 (SPA) |
| Icons | lucide-react + inline SVG |
| Toasts | sonner |
| Utilities | clsx + tailwind-merge (`cn()`) |

---

## 2. Getting started

```bash
# 1. install
npm install

# 2. dev server (http://localhost:5173)
npm run dev

# 3. production build (type-check + bundle → dist/)
npm run build

# 4. preview the production build (http://localhost:4173)
npm run preview
```

Other scripts:

```bash
npm run lint           # tsc --noEmit (type-check only)
npm run fetch:commits  # refresh real GitHub commit counts (also runs automatically on build)
```

> `npm run build` first runs `prebuild` → `scripts/fetch-commits.mjs`, which fetches the real
> monthly public-commit counts from GitHub and writes `src/data/github-commits.json`, then bundles
> the app. Set `GITHUB_TOKEN` in the environment for a higher API rate limit. If the fetch cannot
> complete (offline / rate-limited), the committed snapshot is kept and the build still succeeds.

---

## 3. Project structure

```
yash-portfolio/
├── docs/                       # design + implementation documentation
│   ├── DESIGN.md  STRUCTURE.md  COMPONENTS.md  ANIMATIONS.md
│   ├── RESPONSIVE.md  CONTENT.md  IMPLEMENTATION.md
├── public/
│   ├── favicon.svg
│   ├── avatar.svg              # placeholder monogram (replace with real photo)
│   ├── Yash-Baviskar-Resume.pdf# placeholder (replace with real resume)
│   └── projects/*.svg          # project cover art
├── src/
│   ├── App.tsx                 # router + providers + layout chrome
│   ├── index.css               # design tokens, base layer, texture utilities
│   ├── components/
│   │   ├── Seo.tsx             # per-route title/description/canonical/OG
│   │   ├── layout/             # Navbar, Footer, FixedBackground, BlueprintPattern,
│   │   │                       # ThemeToggle, CommandPalette, IntroLoader
│   │   ├── sections/           # Hero, About, Experience, Skills, Projects, Contact
│   │   │   └── about/          # Journey, Education, GitHubCommits
│   │   └── ui/                 # ShuffleText, Reveal, BentoCard, SectionHeader, Tag,
│   │                           # SocialRow, ProjectCard, icons
│   ├── data/                   # profile, nav, journey, education, experience, skills,
│   │                           # projects, github-commits.json (build-time snapshot)
│   ├── hooks/useTheme.tsx      # dark/light with no-flash persistence
│   ├── lib/utils.ts            # cn()
│   └── pages/                  # Home, ProjectsPage, BlogsPage, ResumePage, NotFound
├── scripts/fetch-commits.mjs   # refreshes real GitHub commit counts (runs on prebuild)
├── index.html                  # meta/SEO, fonts, no-flash theme script
├── tailwind.config.ts
└── vite.config.ts
```

---

## 4. Content you must supply

The site ships with safe placeholders. Search the codebase for `[FILL]` and replace:

| Item | Where | Note |
|---|---|---|
| Contact email | [src/data/profile.ts](src/data/profile.ts) | empty → contact form falls back to `mailto` |
| Contact form endpoint | [src/components/sections/Contact.tsx](src/components/sections/Contact.tsx) | set `ENDPOINT` (Formspree/EmailJS/serverless) or leave blank to use `mailto` |
| Company location / start date | [src/data/experience.ts](src/data/experience.ts) | currently blank |
| College name & years | [src/data/education.ts](src/data/education.ts) | confirm/adjust |
| Profile photo | [public/avatar.svg](public/avatar.svg) | replace with a real image |
| Resume PDF | [public/Yash-Baviskar-Resume.pdf](public/Yash-Baviskar-Resume.pdf) | placeholder — replace with the real file |

All other content (identity, bio, skills, projects, links) is real and taken from the brief.

---

## 5. Deployment

The build output is a static SPA in `dist/`. Deploy it to any static host.

**Vercel** — the repository's `vercel.json` sets the Vite framework preset, `npm ci`
install command, `npm run build` build command, `dist` output directory, and SPA fallback
for client-side routes. These values override the project's dashboard framework preset.

**Netlify / Cloudflare Pages** — connect the repo, build command `npm run build`,
output directory `dist`.

**GitHub Pages** — since routes are client-side, add a history fallback so deep links
(`/projects`, `/blogs`, `/resume`) resolve to `index.html`.

- Netlify — add `public/_redirects` with: `/*  /index.html  200`
- GitHub Pages — use a `404.html` copy of `index.html` (SPA redirect trick).

Before deploying, set the real domain in the `canonical` link in
[index.html](index.html) (used as the base for per-route canonical URLs).

---

## 6. Quality checks

- `npm run build` passes with no TypeScript errors.
- Zero console errors on `/`, `/projects`, `/blogs`, `/resume` (verified headless, desktop/tablet/mobile).
- The About "GitHub commits" card renders real, build-time-fetched counts (never invented),
  with no runtime network request.
- Section spacing and typography verified against the reference via computed-style probes
  (see `docs/DESIGN.md` for the token tables).
- Light & dark themes with no flash on load.
- All nav links, in-page anchors and external links functional (`rel="noopener noreferrer"`).

---

## 7. Documentation

Full design and implementation specs live in [`docs/`](docs):

- [DESIGN.md](docs/DESIGN.md) — colour, type, spacing, shadows, animation tokens
- [STRUCTURE.md](docs/STRUCTURE.md) — architecture, navigation, page flow
- [COMPONENTS.md](docs/COMPONENTS.md) — every component's spec
- [ANIMATIONS.md](docs/ANIMATIONS.md) — motion & interaction specs
- [RESPONSIVE.md](docs/RESPONSIVE.md) — breakpoints & adaptive behaviour
- [CONTENT.md](docs/CONTENT.md) — content mapping & placeholder list
- [IMPLEMENTATION.md](docs/IMPLEMENTATION.md) — stack, architecture, setup, QA
