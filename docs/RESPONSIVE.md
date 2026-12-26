# RESPONSIVE.md — Responsive Behaviour

Breakpoints are Tailwind defaults; the primary layout switch is **`md` (768px)**.
Reference: `https://thanas.dev/`.

| Token | Min width |
|---|---|
| `sm` | 640px |
| `md` | 768px |
| `lg` | 1024px |
| `xl` | 1280px |
| `2xl` | 1536px |

## 1. Desktop (≥1024px)

- **Navbar**: floating island, `max-w-5xl`, `rounded-2xl`, `h-[52px]`, blur; logo + inline links + search + theme toggle.
- **Hero**: 2 columns `1.15fr / 0.85fr`; name `text-8xl`; avatar right.
- **About**: 6-column bento — About Me (4) / Journey (2, 2-row) / Education (2) / Commits (2).
- **Experience**: full-width company list, expanded positions.
- **Skills**: 2 columns.
- **Projects (home)**: horizontal carousel.
- **Projects page**: split view, list left (`50%`) + sticky preview right, viewport-height locked.
- **Resume page**: `max-w-4xl`, buttons right-aligned beside the title.
- **`lg` extra**: `html { zoom: clamp(1, calc(1 + (100vh - 700px)/380px * .13), 1.13) }` — UI scales with tall screens.

## 2. Tablet (768px – 1023px)

- Same as desktop layout (all `md:` rules active); slightly smaller type scale, `px-6` padding.
- Nav still the inline island (mobile drawer only below `md`).

## 3. Mobile (<768px)

- **Navbar**: compact bar (logo + `Hamburger`). Drawer expands to `100dvh` (blurred), links
  `text-[2rem] font-bold` stacked, "Search…" row + theme toggle; body scroll locked.
- **Hero**: single column, centered; name `text-6xl → text-7xl`; avatar below/above; `pt-[60px]`.
- **About**: single column; card order becomes About Me → Journey → Education → Commits
  (via `order-*` classes; some reordered between mobile and desktop).
- **Experience**: stacked cards; positions collapsed by default; tags wrap.
- **Skills**: single column.
- **Projects**: carousel scrolls horizontally (touch); page list becomes a single column with
  inline previews (no sticky panel).
- **Contact**: full-width form, `max-w-3xl` → full.
- **Resume page**: title stacks above buttons; preview full-width.

## 4. Navigation changes (summary)

| | Desktop | Mobile |
|---|---|---|
| Bar | Inline island (`max-w-5xl`) | Compact bar |
| Links | Inline row | Full-height drawer |
| Link size | `text-base` | `text-[2rem] bold` |
| Toggle | Round icon button | Inside drawer |
| Search | Icon in bar | Row in drawer |

## 5. Component resizing

- Bento/grids: `grid-cols-1` → `md:grid-cols-6` / `md:grid-cols-2`.
- Hero grid: 1 col → `md:grid-cols-[1.15fr_0.85fr]`.
- Container widths are fixed (`max-w-3xl/4xl/5xl/7xl`) + `mx-auto px-6`, so inner content
  reflows rather than scaling.
- Text uses responsive sizes (`text-6xl sm:text-7xl md:text-8xl`, `text-2xl md:text-3xl`).

## 6. Mobile interaction behaviour

- Touch targets ≥ 40px; drawer links large and tappable.
- Carousels use native horizontal scroll with momentum; hidden scrollbars.
- Hover-only effects (card glow, letter shuffle, tooltips) degrade gracefully on touch.
- Intro loader sizes down (`160×145`).
- Respect safe areas (`viewport-fit=cover`, `env(safe-area-inset-*)` where relevant).
