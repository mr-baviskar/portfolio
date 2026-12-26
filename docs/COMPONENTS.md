# COMPONENTS.md — Component Specifications

Each entry gives the purpose, visual spec, props/data and behaviour observed on the reference site.

---

## Layout & chrome

### `FixedBackground`
- Fixed, full-screen (`inset-0`), `z-0`, fill `hsl(var(--background))`.
- Renders an SVG `40×40` grid pattern, `stroke-width 0.5`, `opacity 0.06`, stroke `currentColor` (foreground).
- Sits behind all page content.

### `BlueprintPattern` (decorative)
- Three masked layers tinted from foreground:
  1. dot grid `radial-gradient(circle, tint 1px, transparent 1.4px)`, size `14px 14px`;
  2. hatch `repeating-linear-gradient(45deg, tint 0 1px, transparent 1px 8px)`;
  3. fine grid `linear-gradient` ×2 (0deg/90deg), size `12px 12px`.
- Small `+` crosshair and circle SVG markers (`11×11`, stroke 1).
- Vertical fade mask `linear-gradient(to bottom, transparent, black 8%, black 92%, transparent)`.

### `IntroLoader`
- Full-screen `z-[9999]` overlay, `bg-background`.
- Animated wordmark (`yash` + pulsing dot) centred; ASCII caption bottom-left
  (`font-mono text-[9px] text-foreground/70`).
- Shown once per session (`sessionStorage` flag), exit `opacity 0.35s easeOut`;
  skipped/instant under `prefers-reduced-motion`.
- `role="status"`, `aria-label="Loading portfolio"`.

> **Resolved conflict:** `COMPONENTS.md` originally described a canvas sprite sheet
> (`/loading-sprite.webp`). No sprite asset is available, and `CONTENT.md` §13 permits
> a static/placeholder intro — so this build ships the simplified wordmark loader above.

### `Navbar`
- Fixed top; transparent `h-16` at scrollY ≤ 8.
- On scroll → floating island: `max-w-5xl`, `rounded-2xl`, `h-[52px]`, `px-4 md:px-8 pt-3`,
  `backdrop-filter: blur(16px) saturate(130%)`, border + shadow (theme variants).
- Left: `ShuffleText` logo. Right: search icon, nav links (5), `ThemeToggle`.
- Mobile (`< md`): logo + `Hamburger` (animated); drawer expands to `100dvh`, blurred,
  staggered links (`text-[2rem] font-bold`), "Search…" row, theme toggle; body scroll locked.

### `ThemeToggle`
- Button `w-8 h-8 rounded-full border`; icon animates between sun/moon (scale/rotate) with framer-motion.
- Toggles `.dark` on `<html>`, persists to `localStorage.theme`.

### `CommandPalette`
- Overlay opened by the nav search icon or `window.dispatchEvent(new Event("open-command-palette"))`.
- Lists routes and projects for quick navigation.

### `Footer`
- Follows home content; same token palette; social links + nav + copyright.

## Home sections

### `Hero` (`#hero`)
- `min-h-[50vh]`, centered, `pt-[60px] md:pt-[135px] pb-[80px]`.
- Grid `md:grid-cols-[1.15fr_0.85fr]`, `gap-6`, `max-w-[63rem]`.
- Left (enters `x:-60→0`, 0.8s): `h1` name (`Space Grotesk`, `text-6xl sm:text-7xl md:text-8xl`,
  `leading-[1.08]`) + `StatusDot`; tagline `text-base md:text-lg text-muted-foreground max-w-md`;
  `SocialRow` (`gap-5`).
- Right: `Avatar` image.
- **`StatusDot`**: colored ring dot next to the name; green = online; tooltip = status text
  (reference uses live Discord presence via Lanyard).

### `About` (`#about`) — bento
- `max-w-5xl`, `grid grid-cols-1 md:grid-cols-6 gap-4`.
- Cells (`BentoCard`):

  | Cell | Classes | Content |
  |---|---|---|
  | AboutMe | `md:col-span-4 min-h-[10rem] order-1 md:order-2` | serif `h3` "About Me" + 2–3 paragraphs |
  | Journey | `md:col-span-2 md:row-span-2 order-2 md:order-1` | eyebrow + `TimelineItem[]` |
  | Education | `md:col-span-2 min-h-[8rem] order-3` | eyebrow + school rows (name/detail/years badge) |
  | GitHubCommits | `md:col-span-2 min-h-[8rem] order-4` | eyebrow + big number + monthly bars |

### `BentoCard`
- `relative rounded-xl overflow-hidden p-5`.
- Border `1.5px solid var(--gradient-card-border)`; bg `var(--gradient-card-bg)`.
- **Proximity glow** layer (`spread 40`, `proximity 64`, `borderWidth 1.5`, `blur 0`) that
  tracks the cursor. `props: { className?, children }`.

### `TimelineItem`
- Row: `flex items-stretch gap-3 flex-1`.
- Node dot + vertical connector line (`bg-foreground/40`, `my-1`).
- Content: year (`text-sm font-bold`) + optional suffix (italic serif, muted) over a
  description (`text-sm text-foreground/80 leading-relaxed`).
- `props: { year, suffix?, description, isFirst, isLast }`.

### `GitHubCommits` (GitHub commits + monthly bars)
- Card header eyebrow "GitHub commits" (`text-xs uppercase tracking-widest text-muted-foreground`).
- Shows the sum of the last **6 complete months** as a large mono number (`font-mono text-3xl
  font-bold tabular-nums`) with a `text-xs` muted caption (`commits · last 6 months`).
- Bars: one per month, scaled to `max(values)` with a `6%` minimum height, `bg-foreground/80`,
  month label (`font-mono text-[10px]`). Row is `mt-auto` so it pins to the card bottom.
- **Data source (real, no invented numbers):** `scripts/fetch-commits.mjs` queries GitHub's
  public commit-search API
  (`GET https://api.github.com/search/commits?q=author:<user>+author-date:FROM..TO&per_page=1`
  → `total_count`), one request per month, and writes the counts to
  `src/data/github-commits.json`. The script runs automatically via the `prebuild` npm script
  (so numbers refresh on every deploy) and can be run on demand with `npm run fetch:commits`.
- The component itself is a **pure, static renderer** of that JSON — no runtime network
  request, so the card is instant and the browser console stays clean.
- Handles a `GITHUB_TOKEN` env var (higher rate limit) and, if the fetch cannot complete,
  exits `0` without overwriting the committed snapshot, so the build never breaks.
- **Empty state:** if the snapshot has no data, the card degrades to a serif "Public activity"
  line, a one-line description, and a "View profile" link to GitHub
  (`target="_blank" rel="noopener noreferrer"`).

## Experience

### `SectionHeader`
- Reused by Experience/Skills/Projects.
- Optional eyebrow (`text-xs uppercase tracking-widest text-muted-foreground`),
  serif title (`Averia Serif Libre text-2xl md:text-3xl font-bold`), optional handwritten note
  (`Caveat text-xl md:text-2xl text-muted-foreground/70 -rotate-1`).

### `ExperienceList` / `CompanyCard`
- Header: eyebrow "What I'm up to" + `h2` "Experience".
- Each company: logo (optionally ring-bordered), name, location, optional "current" badge,
  website link, and collapsible **positions**.
- `PositionRow`: title, employment period, employment type, icon, description, optional `Tag` chips.

### `Tag`
- Small chip used for skills/tech on experience rows.

## Skills

### `SkillCategories` (`#tech`)
- Header: serif `h3` "Skills & stacks." + `Caveat` note.
- `grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-7`; each category = label + wrapping `SkillChip`s.

### `SkillChip`
- Pill: `pl-3 pr-4 py-2 rounded-full bg-secondary/60 border border-foreground/10
  text-sm font-medium text-foreground/80`; hover → `bg-foreground text-background`.
- Icon + name; staggered fade-in.

## Projects

### `ProjectCard`
- Cover image, title, short description, tech `Tag`s; hover lift/zoom; links to live/GitHub.

### `ProjectCarousel`
- Horizontal scroll row (`overflow-hidden` section); snap/scroll; edge fades.

### Projects page list
- Row per project; hover → preview panel shows `imageSrc` + `longDescription` + `detailTags`.

## Blog / Resume

### Blog cards (Blogs page)
- Paper background; `.newspaper-md` serif typography; Caveat accents.

### `ResumePreview` (Resume page)
- `rounded-2xl` preview of resume; "Open as PDF" (outline) + "Download" (solid) buttons.

### `ContactForm` (`#contact`)
- Quicksand font; `max-w-3xl`; fields `name`, `email`, `message` (reference also sends `username`, `location`).
- Submits JSON to an API endpoint; success/error via sonner toasts; resets on success.

## Primitives

`ShuffleText` (per-char hover slide), `Reveal` (framer-motion whileInView wrapper),
`SocialRow` (icon links + tooltips), `ThemeToggle`, `Hamburger`, `BentoCard`, `Tag`, `SkillChip`.
