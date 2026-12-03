# ANIMATIONS.md — Motion & Interaction Spec

All motion uses **framer-motion** unless noted. Reference: `https://thanas.dev/`.

---

## 1. Scroll-reveal (section entrances)

Pattern used by every section (`Reveal` wrapper):

```tsx
<motion.div
  initial={{ y: 20, opacity: 0 }}
  whileInView={{ y: 0, opacity: 1 }}
  viewport={{ once: true, margin: "-100px" }}   // sections use -100px…-120px
  transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
/>
```

Variations observed:
- Contact: `y: 40 → 0`, `duration 0.7`, `margin "-100px"`.
- Projects header: `y: 20 → 0`, `duration 0.6`, `margin "-120px"`.
- Resume page blocks: `opacity/y`, `duration 0.5–0.6`, staggered `delay 0.1 / 0.2`.

## 2. Hero entrance

- Left column: `initial { x: -60, opacity: 0 }` → `animate { x: 0, opacity: 1 }`,
  `duration 0.8`, `ease [0.25, 0.1, 0, 1]`.
- Right column (avatar): fade/slide-in similarly.

## 3. Hover interactions

| Element | Effect |
|---|---|
| Logo / nav links (`ShuffleText`) | Text split per character; on hover the top copy moves `y: 0 → -100%` while a duplicate moves `y: 100% → 0`. Stagger `0.035s × index`, `easeInOut`. |
| Bento card | Animated `1.5px` border glow follows pointer (`spread 40`, `proximity 64`). |
| Skill chip | Colour inversion: `bg-secondary/60 text-foreground/80` → `bg-foreground text-background` (+ border→foreground), `transition-colors 200ms`. |
| Nav links | `text-muted-foreground` → `text-foreground`, `duration 200ms`. |
| Social icons | `text-muted-foreground` → `text-foreground`; tooltip appears (opacity/visibility, `duration 100ms`). |
| Buttons | Outline → `bg-foreground text-background`; solid → `opacity-90`. |
| Project card | Slight lift / image zoom. |

## 4. Navigation animations

- Navbar state change: `transition-all 300ms cubic-bezier(.4,0,.2,1)` (transparent → blur island).
- Mobile drawer: height animates to `100dvh` (`duration 0.5`, `ease [.4,0,.2,1]`); links fade/slide
  in staggered `+0.05s` each starting `delay 0.2`.
- Hamburger: SVG path `stroke-dasharray`/rotation morph to "X", `~500ms`.
- Theme toggle icon: sun↔moon scale/rotate via motion; whole theme change transitions color `~500ms`.

## 5. Loading / intro

- Intro overlay: canvas sprite animation (~10 fps, 1.25s warm-up, 1.6s first visit).
- Exit: `opacity → 0`, `duration 0.35`, `easeOut`, then unmount.
- Images: `preload` the loading sprite (`fetchpriority="high"`).

## 6. Interactive components

- **Command palette**: overlay open/close with fade; keyboard (⌘K / Ctrl-K style) + nav search icon;
  global `window` event `open-command-palette`.
- **Accordion** (experience positions): smooth expand/collapse height.
- **Projects preview**: hovering/selecting a project row swaps the preview panel content.
- **Toasts** (sonner): enter/exit with default slide/fade; success "Message sent successfully!".

## 7. Reduced motion

Respect `prefers-reduced-motion` — disable transform-based reveals and the letter-shuffle,
keep opacity fades, and skip the intro loader animation (show content immediately).

## 8. Performance notes

- Use `once: true` on in-view reveals so animations run a single time.
- Animate only `transform` / `opacity` (GPU-friendly).
- Lazy-load heavy assets (project covers) and decode the sprite once.
