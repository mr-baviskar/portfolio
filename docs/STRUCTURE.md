# STRUCTURE.md — Website Architecture

Derived from the reference routes and component tree of `https://thanas.dev/`.

---

## 1. Routes

SPA routes (rendered client-side; each page also sets its own `<title>`/meta via a Helmet-like component):

| Path | Component | Purpose |
|---|---|---|
| `/` | `Home` | Main one-page portfolio (hero → about → experience → skills → projects → contact) |
| `/projects` | `ProjectsPage` | Full projects browser (split list + live preview) |
| `/blogs` | `BlogsPage` | Writing / newspaper-styled page |
| `/resume` | `ResumePage` | Resume preview + download |
| `*` | `NotFound` | 404 (wordmark + console warn log) |

> **Resolved conflict:** the reference logs a console *error* on 404. Because the build
> requirement is a clean browser console, the implementation uses `console.warn` instead
> (see `IMPLEMENTATION.md` §7 QA checklist).

## 2. Global shell (all pages)

```
<App>
  <ThemeProvider>            (adds .dark to <html>, persists to localStorage)
    <Routes>
      page:
        <IntroLoader/>        once per session
        <FixedBackground/>    fixed z-0: page bg + 40px grid @ 6% opacity
        <Navbar/>             fixed top, z-50
        <main class="relative z-10">
          <decorative blueprint pattern/>
          ...page sections...
        </main>
        <Footer/> (home) / page-specific chrome
        <CommandPalette/>     opened by search icon or window event "open-command-palette"
        <Toaster/>            sonner
```

## 3. Home page section order

1. **Hero** — `id="hero"` — name, tagline, socials, avatar.
2. **About** — `id="about"` — bento grid (About Me / Journey / Education / GitHub Commits).
3. **Experience** — eyebrow "What I'm up to", title "Experience", company accordion list.
4. **Skills** — `id="tech"` — "Skills & stacks." + handwritten note + chip categories.
5. **Projects** — `id="projects"` — heading + "View all →" + horizontal carousel.
6. **Contact** — `id="contact"` — Quicksand-styled form.
7. **Footer**.

Anchors `#about`, `#tech`, `#projects`, `#contact` are the nav scroll targets.

## 4. Navigation hierarchy

**Primary nav** (`Navbar`):
`Home → /` · `Projects → /projects` · `Blogs → /blogs` · `Resume → /resume` · `Contact → /#contact`
plus a **search** button (command palette) and a **theme toggle**.

- Desktop: transparent bar at top → floating blurred `rounded-2xl` island on scroll.
- Mobile: logo + hamburger → full-height drawer with the same links (2rem bold) + Search + theme toggle.
- Logo "thanas." links to `/` (Yash: "yash." / "yash baviskar.").

**Secondary**: in-page anchor links (`/#contact`), "View all →" (`/projects`), social icon links,
footer links, command palette (⌘K-style search of routes + projects).

## 5. Page-level architecture

### Home
```
<Home>
  <Hero/>            section#hero
  <About/>           section#about  → <BentoGrid> [AboutMe, Journey, Education, GitHubCommits]
  <Experience/>      section        → <SectionHeader/> + <ExperienceList>
  <Skills/>          section#tech   → <SectionHeader/> + <SkillCategories>
  <Projects/>        section#projects → header + <ProjectCarousel>
  <Contact/>         section#contact → <ContactForm>
  <Footer/>
</Home>
```

### Projects page
Two-column layout (`max-w-7xl`, `md:flex-row`, "md:h-screen md:overflow-hidden"):
- **Left** (`md:w-[50%]`): handwritten note "hover to peek", `h1` "My Projects",
  vertical scrolling list of project rows; hovering a row previews it on the right.
- **Right**: sticky preview panel showing the selected project's image + details.
- Top/bottom mask fade on the scroll list; custom hidden scrollbar.

### Blogs page
Own full-screen background (`#F9F7F1` / `#2F2F2F`); "newspaper" content column using
`.newspaper-md` serif styles; nav on top.

### Resume page
`max-w-4xl`: header row with `h1` "RESUME" (uppercase, `font-black`) + "Open as PDF" / "Download"
buttons; below, a `rounded-2xl` preview of the resume; a decorative background behind.

## 6. Component relationships (summary)

```
App
├─ ThemeProvider
├─ IntroLoader ─ (session-once, canvas sprite)
├─ FixedBackground  (base + grid overlay)
├─ BlueprintPattern (dot/hatch/grid decor, masked)
├─ Navbar ─ ShuffleText, ThemeToggle, CommandPaletteTrigger, MobileMenu
├─ Hero ─ StatusDot, SocialRow, Avatar
├─ About ─ BentoCard(BentoGrid) ─ AboutMe, Journey(TimelineItem), Education, GitHubCommits
├─ Experience ─ SectionHeader, CompanyCard(Accordion, PositionRow, Tag)
├─ Skills ─ SectionHeader, SkillChip
├─ Projects ─ SectionHeader, ProjectCard / ProjectCarousel
├─ Contact ─ ContactForm (fields, Toast)
├─ Footer ─ SocialRow, FooterLinks
└─ CommandPalette (overlay)
```

## 7. Page flow / navigation behavior

- SPA client routing; nav active state derived from `useLocation().pathname`.
- On route change: mobile menu closes; scroll resets; reveal animations replay via `whileInView`.
- `#contact` link: if on `/`, smooth-scrolls; else navigates to `/` then scrolls.
- Command palette and search are global (window event `open-command-palette`).
- External links (GitHub, LinkedIn, project live/repo) open with `target="_blank" rel="noopener noreferrer"`.

## 8. Content model (data-driven)

Sections are rendered from typed data arrays so content can be edited without touching layout:
- `journey[]`, `education[]`, `experience[]`, `skillCategories[]`, `projects[]`, `socials[]`.
- `projects[]` schema (from reference):
  `{ id, title, description, longDescription, imageSrc, tags: string[], detailTags?: string[], live?: string, github?: string }`.
