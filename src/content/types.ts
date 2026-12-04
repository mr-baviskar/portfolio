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
  bio: string[];
  socials: SocialLink[];
}

export interface MetaContent {
  siteTitle: string;
  siteDescription: string;
  keywords: string[];
  ogImage?: string;
}

export interface SectionSetting {
  /** Anchors to the section element id. */
  id: string;
  label: string;
  visible: boolean;
}

export interface SettingsContent {
  defaultTheme: "dark" | "light" | "system";
  /** HSL triple, e.g. "153 46% 49%" — applied as `--brand`. */
  accent: string;
  /** HSL triple used for the card proximity glow. */
  glow: string;
  sectionOrder: SectionSetting[];
  footerNote: string;
}

export interface ExperiencePosition {
  title: string;
  period: string;
  type: string;
  description: string;
  tags?: string[];
}

export interface ExperienceContent {
  id: string;
  company: string;
  location: string;
  website?: string;
  current?: boolean;
  positions: ExperiencePosition[];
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
  /** Additional screenshots (beyond imageSrc) for the detail gallery. */
  screenshots?: string[];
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
];
