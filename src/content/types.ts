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

export interface JourneyContent {
  year: string;
  suffix?: string;
  description: string;
}

export interface PostContent {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  url?: string;
  body?: string;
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
  education: EducationContent[];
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
  "education",
  "journey",
  "posts",
  "contact",
  "footer",
];
