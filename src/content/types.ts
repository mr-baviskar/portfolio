/**
 * Shared content model.
 *
 * Every section of the portfolio is a JSON document stored in Postgres
 * (table `content`, one row per key). This file is the single source of truth
 * for both the server (validation + seeding) and the frontend (rendering +
 * static fallback). It intentionally contains no React / DOM imports so it can
 * be imported from Node and the browser alike.
 */

export interface SocialLink {
  label: string;
  href: string;
}

export interface ProfileContent {
  name: string;
  wordmark: string;
  roles: string;
  taglineLine1: string;
  taglineLine2: string;
  location: string;
  email: string;
  avatar: string;
  resumePath: string;
  /** Optional image of the résumé, shown inline on /resume. */
  resumeImage?: string;
  bio: string[];
  /** Links shown under the hero and in the command palette. */
  socials: SocialLink[];
  /** Links shown in the closing contact / footer block. Independent of `socials`. */
  footerSocials: SocialLink[];
}

export interface MetaContent {
  siteTitle: string;
  siteDescription: string;
  keywords: string[];
  ogImage?: string;
  /** Favicon shown in the browser tab / bookmarks (absolute URL or /path). */
  favicon?: string;
}

export interface SectionSetting {
  /** Anchors to the section element id. */
  id: string;
  label: string;
  visible: boolean;
}

/** One entry in the site navbar. Owners toggle `visible` from the dashboard. */
export interface NavLinkSetting {
  /** Display label shown in the navbar. */
  label: string;
  /** Route or in-page anchor the link points at, e.g. "/projects" or "/#contact". */
  href: string;
  /** When false the link is hidden from the navbar (the page stays reachable by URL). */
  visible: boolean;
}

export interface SettingsContent {
  defaultTheme: "dark" | "light" | "system";
  /** HSL triple, e.g. "217 91% 58%" — applied as `--brand`. Also drives the card proximity glow. */
  accent: string;
  sectionOrder: SectionSetting[];
  /** Which pages appear in the navbar, and their order. */
  navLinks?: NavLinkSetting[];
  /** Justify every prose paragraph site-wide (per-paragraph alignment overrides it). */
  justifyText?: boolean;
}

export interface ExperiencePosition {
  title: string;
  period: string;
  type: string;
  description: string;
  /** Bullet points describing what the role involved. */
  responsibilities?: string[];
  tags?: string[];
}

export interface ExperienceContent {
  id: string;
  company: string;
  /** Company logo URL; falls back to initials when empty. */
  logo?: string;
  location: string;
  website?: string;
  current?: boolean;
  positions: ExperiencePosition[];
}

/** Signature background animations available to a project's detail page. */
export const PROJECT_ANIMATIONS = [
  "none",
  "contour",
  "grid",
  "aurora",
  "waves",
  "rays",
  "particles",
] as const;
export type ProjectAnimation = (typeof PROJECT_ANIMATIONS)[number];

/** Accent themes available to a project's detail page. */
export const PROJECT_THEMES = ["mono", "ocean", "sunset", "forest", "violet", "rose"] as const;
export type ProjectTheme = (typeof PROJECT_THEMES)[number];

/** One image in a project's detail gallery, with its own caption and info. */
export interface GalleryItem {
  /** Image URL (uploaded media or /path). */
  src: string;
  /** Short heading shown on the gallery card and in the lightbox. */
  title?: string;
  /** Longer write-up shown in the lightbox info panel (markdown-lite). */
  description?: string;
  /** Optional chips shown with the shot. */
  tags?: string[];
}

export interface ProjectContent {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  imageSrc: string;
  tags: string[];
  detailTags?: string[];
  live?: string;
  github?: string;
  /** Free-form grouping used by the projects filter (e.g. "Cloud", "DevOps"). */
  category?: string;
  /** Highlights the project in the featured section on the listing page. */
  featured?: boolean;
  /** Short meta shown on the detail hero, e.g. "2025". */
  year?: string;
  /** Owner's role on the project, e.g. "Solo · Infrastructure". */
  role?: string;
  /** Detail-page narrative sections — rendered only when provided. */
  problem?: string;
  solution?: string;
  architecture?: string;
  features?: string[];
  futureImprovements?: string[];
  /** Additional gallery shots (beyond imageSrc), each with its own info. */
  screenshots?: GalleryItem[];
  /** Detail-page signature background animation (chosen in /admin). */
  animation?: ProjectAnimation;
  /** Detail-page accent theme (chosen in /admin). */
  theme?: ProjectTheme;
}

export interface SkillItem {
  name: string;
  /** Lucide icon name, resolved on the client via the icon registry. */
  icon: string;
}

export interface SkillCategoryContent {
  label: string;
  items: SkillItem[];
}

export interface EducationContent {
  institution: string;
  detail: string;
  years: string;
}

/** A "what I do" capability card. Its icon is auto-derived from the text. */
export interface ServiceContent {
  title: string;
  description: string;
  /** Optional supporting bullet points. */
  points?: string[];
}

/** A professional certification or credential. */
export interface CertificationContent {
  name: string;
  issuer: string;
  year: string;
  /** Optional credential / verification URL. */
  url?: string;
  /** Optional badge image. */
  image?: string;
}

export interface JourneyContent {
  year: string;
  suffix?: string;
  description: string;
}

export interface PostContent {
  /** Also used as the URL slug at /blogs/:id. */
  id: string;
  title: string;
  excerpt: string;
  date: string;
  /** Optional external link — used when a post lives off-site and has no body. */
  url?: string;
  /** Markdown body rendered on the post page. */
  body?: string;
  /** Cover image (absolute URL, /path, or uploaded media URL). */
  cover?: string;
  /** Grouping used by the blog filter, e.g. "AWS", "Docker". */
  category?: string;
  tags?: string[];
  /** Pins the post to the featured slot on the blog index. */
  featured?: boolean;
  /** Optional manual override; otherwise reading time is derived from the body. */
  readingMinutes?: number;
}

export interface ContactContent {
  heading: string;
  blurb: string;
  email: string;
}

export interface FooterContent {
  note: string;
}

/** One bar in the GitHub activity chart shown in the About section. */
export interface GitHubMonth {
  label: string;
  value: number;
  /** ISO start of the month (`YYYY-MM-01`); lets the card roll onto the current window. */
  from?: string;
}

/**
 * Optional override for the GitHub activity card. Leave `months` empty to keep
 * the real numbers the build fetches from GitHub (see scripts/fetch-commits.mjs);
 * fill them in from /admin to override the chart without a rebuild.
 */
export interface GitHubContent {
  /** GitHub username the card links to. */
  user: string;
  /** Headline total; falls back to the sum of `months` when left at 0. */
  total: number;
  /** One entry per month. Empty = use the auto-fetched numbers. */
  months: GitHubMonth[];
}

export interface ContentMap {
  meta: MetaContent;
  profile: ProfileContent;
  settings: SettingsContent;
  experience: ExperienceContent[];
  projects: ProjectContent[];
  skills: SkillCategoryContent[];
  services: ServiceContent[];
  education: EducationContent[];
  certifications: CertificationContent[];
  journey: JourneyContent[];
  posts: PostContent[];
  contact: ContactContent;
  footer: FooterContent;
  github: GitHubContent;
}

export type ContentKey = keyof ContentMap;

export const CONTENT_KEYS: ContentKey[] = [
  "meta",
  "profile",
  "settings",
  "experience",
  "projects",
  "skills",
  "services",
  "education",
  "certifications",
  "journey",
  "posts",
  "contact",
  "footer",
  "github",
];
