# DESIGN.md — Design System

Derived from direct inspection of the rendered reference site `https://thanas.dev/`
(its `index-*.css` token block, Tailwind output, and compiled React bundle).

---

## 1. Design language

A **minimal, monochrome, editorial + "technical blueprint"** personal portfolio:

- Near-neutral base (near-white in light, near-black in dark). **No saturated brand color.**
- A single **green accent** limited to the live-status "glow" and link hovers.
- Engineering-paper textures: fine grid, dot grid and 45° hatch overlays.
- Bento cards with a **cursor-proximity border glow**.
- Typography contrast: grotesk display + **serif section titles** + **handwritten accents** + **mono eyebrows**.
- Motion is subtle: fade/slide reveals, letter-shuffle hovers, backdrop-blur nav.

## 2. Color palette (exact tokens)

Tokens are HSL triples consumed as `hsl(var(--token))` (shadcn/ui convention).

### Light theme (`:root`)
| Token | HSL | ~HEX | Use |
|---|---|---|---|
| `--background` | `240 20% 99%` | `#FCFCFD` | page background |
| `--foreground` | `0 0% 5.5%` | `#0E0E0E` | primary text |
| `--card` | `0 0% 100%` | `#FFFFFF` | card surface |
| `--card-foreground` | `0 0% 5.5%` | `#0E0E0E` | card text |
| `--popover` | `0 0% 100%` | `#FFFFFF` | popovers |
| `--primary` | `0 0% 5.5%` | `#0E0E0E` | primary button bg |
| `--primary-foreground` | `0 0% 100%` | `#FFFFFF` | primary button text |
| `--secondary` | `240 8% 97.5%` | `#F8F8F9` | chips / subtle fills |
| `--secondary-foreground` | `0 0% 5.5%` | `#0E0E0E` | on secondary |
| `--muted` | `240 8% 97.5%` | `#F8F8F9` | muted surface |
| `--muted-foreground` | `0 0% 40%` | `#666666` | secondary text |
| `--accent` | `240 8% 94.5%` | `#EFEFF1` | hover surface |
| `--accent-foreground` | `0 0% 5.5%` | `#0E0E0E` | on accent |
| `--destructive` | `0 84.2% 60.2%` | `#EF4343` | errors |
| `--border` | `240 6% 90%` | `#E3E3E6` | borders |
| `--input` | `240 6% 90%` | `#E3E3E6` | input borders |
| `--ring` | `0 0% 5.5%` | `#0E0E0E` | focus ring |
| `--glow-color` | `153 46% 49%` | `#43B47C` | green status/glow accent |
| `--gradient-card-bg` | — | `#F8F8F9` | bento card fill |
| `--gradient-card-border` | — | `#E6E6EA` | bento card border |

### Dark theme (`.dark`)
| Token | HSL | ~HEX | Use |
|---|---|---|---|
| `--background` | `0 0% 5%` | `#0D0D0D` | page background |
| `--foreground` | `0 0% 96%` | `#F5F5F5` | primary text |
| `--card` | `0 0% 6%` | `#0F0F0F` | card surface |
| `--secondary` | `0 0% 10%` | `#1A1A1A` | chips / fills |
| `--muted` | `0 0% 12%` | `#1F1F1F` | muted surface |
| `--muted-foreground` | `0 0% 55%` | `#8C8C8C` | secondary text |
| `--accent` | `0 0% 12%` | `#1F1F1F` | hover surface |
| `--border` | `0 0% 15%` | `#262626` | borders |
| `--input` | `0 0% 15%` | `#262626` | input borders |
| `--ring` | `0 0% 83.1%` | `#D4D4D4` | focus ring |
| `--glow-color` | `0 0% 100%` | `#FFFFFF` | white glow |
| `--gradient-card-bg` | — | `#151515` | bento card fill |
| `--gradient-card-border` | — | `#262626` | bento card border |

- `--radius: 0.5rem`.
- Global `* { border-color: hsl(var(--border)); }`.
- `::selection { background: hsl(var(--foreground)); color: hsl(var(--background)); }`.
- Blogs page has its own paper background: light `#F9F7F1`, dark `#2F2F2F`.

## 3. Typography

`html { font-size: 81%; }` (scales the whole rem system down). On `min-width:1024px`:
`html { zoom: clamp(1, calc(1 + (100vh - 700px)/380px * .13), 1.13); }`.

| Role | Family | Size / weight |
|---|---|---|
| Body / UI | `Inter, sans-serif` | 16px base, weights 300–600 |
| Default headings `h1–h6` | `Space Grotesk, sans-serif` | per element |
| Hero name | `Space Grotesk` | `text-6xl` → `text-8xl`, `font-bold`, lh `1.08` |
| Page titles (`Projects`/`Resume`) | `Space Grotesk` / `Inter` | `text-5xl`, `font-black` |
| Section titles | `Averia Serif Libre` | `text-2xl md:text-3xl`, `font-bold`, `tracking-tight` |
| Eyebrow labels | `Inter` / `JetBrains Mono` | `text-xs`, `font-semibold`, `uppercase`, `tracking-widest` |
| Handwritten accents | `Caveat` | `text-xl md:text-2xl` |
| Numbers / badges | `JetBrains Mono` | `tabular-nums` |
| Contact section | `Quicksand` | base |
| Blog article body | `Playfair Display` (h) + `Droid Serif` (p) | `.newspaper-md` styles |

Google Fonts requested: Poppins, Space Grotesk, Space Mono, Inter, Bebas Neue,
Playfair Display, Quicksand, Oswald, Roboto, JetBrains Mono, League Gothic,
Averia Serif Libre, Caveat, Fredoka, Instrument Serif, Work Sans, Capriola,
Caesar Dressing, Chelsea Market. Local: Blocky, Tanker, MightySouly.

## 4. Spacing & layout

- Content width: **`max-w-5xl` (64rem)** for home sections; **`max-w-7xl`** for `/projects`;
  **`max-w-4xl`** for `/resume`; **`max-w-3xl`** for contact.
- Horizontal padding: `px-6` (sections), `px-5` (hero), `px-4 md:px-6` (resume).
- Section vertical rhythm: `py-12`, `py-16`, `py-20`.
- Grids: `gap-4` (bento), `gap-x-10 gap-y-7` (skills), `gap-6` (hero).
- A consistent scale is used: 4 / 6 / 8 / 12 / 16 / 20 px block steps,
  Tailwind default spacing elsewhere.

## 5. Borders, radii, shadows

- Base radius `--radius: 0.5rem`; buttons/inputs `rounded-md`, cards `rounded-xl`,
  mobile nav & resume preview `rounded-2xl`, chips `rounded-full`.
- Bento card border: `1.5px solid var(--gradient-card-border)`.
- Nav island shadow (dark): `0 12px 30px rgba(0,0,0,.25), inset 0 1px 1px 0 rgba(255,255,255,.15)`;
  (light): `0 12px 30px rgba(0,0,0,.06), inset 0 1px 1px 0 rgba(255,255,255,.8)`.

## 6. Buttons

| Variant | Spec |
|---|---|
| Outline (e.g. "Open as PDF") | `px-4 py-2 rounded-lg border border-foreground/20 text-sm font-semibold`, hover → `bg-foreground text-background` |
| Solid (e.g. "Download") | `px-4 py-2 rounded-lg bg-foreground text-background text-sm font-semibold`, hover `opacity-90` |
| Icon (theme/search) | `w-8 h-8 (or 9) rounded-full border`, muted → foreground hover |

## 7. Cards

- **Bento card**: `relative rounded-xl overflow-hidden p-5`, border `1.5px` + bg from tokens,
  inner proximity-glow layer, content `relative z-10`.
- **Skill chip**: `inline-flex items-center gap-2.5 pl-3 pr-4 py-2 rounded-full
  bg-secondary/60 border border-foreground/10 text-sm font-medium text-foreground/80`,
  hover inverts to `bg-foreground text-background`.
- **Project card**: cover image + title + description + tag row; used in the home carousel
  and the `/projects` list/preview.
- **School/company badge**: `rounded-md border border-border bg-muted/70 px-2 py-0.5
  text-sm font-bold font-JetBrains-Mono tabular-nums`.

## 8. Responsive breakpoints

Tailwind defaults; primary breakpoint is `md` (768px).
- `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1536.
- `lg` additionally triggers the viewport-height `zoom` scaling.

## 9. Animation specifications

- Reveal: `{y:20–60, opacity:0}` → `{y:0, opacity:1}`, `whileInView`, `once:true`,
  `margin:"-100px…-120px"`, `duration 0.6–0.8`, `ease:[.25,.1,0,1]`.
- Hero left: `x:-60→0` + fade, 0.8s. Hero right: fade/slide.
- Letters shuffle: per-char `y: 0→-100%` (out) + `y:100%→0` (in), `delay 0.035s × index`.
- Card glow: border segment responds to pointer within `proximity 64`, `spread 40`, `1.5px`.
- Nav: `transition-all 300ms cubic-bezier(.4,0,.2,1)`.
- Intro loader fade-out: `opacity 0.35s easeOut`.
- Theme icon: sun/moon scale/rotate via framer-motion.
