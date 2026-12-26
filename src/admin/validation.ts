import type { ContentKey, ContentMap } from "@/content/types";

/* ==========================================================================
   Client-side validation for the admin dashboard.

   The server validates every save with Zod and remains the source of truth;
   these checks exist so the owner gets instant, inline feedback instead of a
   round-trip rejection. Blank rows are ignored (they are dropped on save by
   `pruneDraft`), so adding a new row never shows an immediate error.
   ========================================================================== */

const trim = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const filled = (...vals: string[]) => vals.some((v) => trim(v) !== "");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** True when the value is empty, a site-relative path, or an absolute link. */
export function isLink(value: string): boolean {
  const t = trim(value);
  if (!t) return true;
  if (t.startsWith("/") || t.startsWith("#")) return true;
  if (!/^(https?:|mailto:|tel:)/i.test(t)) return false;
  try {
    new URL(t);
    return true;
  } catch {
    return false;
  }
}

const LINK_MSG = "must start with https:// or /";

/**
 * Returns a list of human-readable problems for a section, or an empty array
 * when the draft is valid.
 */
export function validateSection<K extends ContentKey>(key: K, value: ContentMap[K]): string[] {
  const issues: string[] = [];
  switch (key) {
    case "profile": {
      const p = value as ContentMap["profile"];
      if (!trim(p.name)) issues.push("Add your full name.");
      if (!trim(p.wordmark)) issues.push("Add a wordmark (shown in the navbar).");
      if (trim(p.email) && !EMAIL_RE.test(trim(p.email))) issues.push("Contact email isn't a valid address.");
      ([
        ["Hero", p.socials],
        ["Footer", p.footerSocials ?? []],
      ] as const).forEach(([group, links]) => {
        links.forEach((s, i) => {
          const label = trim(s.label);
          const href = trim(s.href);
          if (!label && !href) return;
          if (!href) issues.push(`${group} link ${i + 1}: add a URL.`);
          else if (!isLink(href)) issues.push(`${group} link ${i + 1}: URL ${LINK_MSG}.`);
        });
      });
      break;
    }
    case "meta": {
      const m = value as ContentMap["meta"];
      if (!trim(m.siteTitle)) issues.push("Add a site title.");
      if (trim(m.ogImage ?? "") && !isLink(m.ogImage ?? "")) issues.push(`Share image ${LINK_MSG}.`);
      if (trim(m.favicon ?? "") && !isLink(m.favicon ?? "")) issues.push(`Favicon ${LINK_MSG}.`);
      break;
    }
    case "contact": {
      const c = value as ContentMap["contact"];
      if (!trim(c.heading)) issues.push("Add a heading for the contact section.");
      if (trim(c.email) && !EMAIL_RE.test(trim(c.email))) issues.push("Contact email isn't a valid address.");
      break;
    }
    case "experience": {
      (value as ContentMap["experience"]).forEach((c, i) => {
        const label = trim(c.company) || `Company ${i + 1}`;
        if (!filled(c.company, c.location, c.website ?? "") && c.positions.length === 0) return;
        if (trim(c.website ?? "") && !isLink(c.website ?? "")) issues.push(`${label}: website ${LINK_MSG}.`);
        c.positions.forEach((pos, pi) => {
          if (!filled(pos.title, pos.description, pos.period, pos.type)) return;
          if (!trim(pos.title)) issues.push(`${label} · position ${pi + 1}: add a title.`);
        });
      });
      break;
    }
    case "projects": {
      (value as ContentMap["projects"]).forEach((p, i) => {
        const label = trim(p.title) || `Project ${i + 1}`;
        if (!filled(p.title, p.description, p.longDescription, p.imageSrc) && p.tags.length === 0) return;
        if (!trim(p.title)) issues.push(`Project ${i + 1}: add a title.`);
        if (!trim(p.id)) issues.push(`${label}: add an ID/anchor.`);
        if (trim(p.github ?? "") && !isLink(p.github ?? "")) issues.push(`${label}: GitHub URL ${LINK_MSG}.`);
        if (trim(p.live ?? "") && !isLink(p.live ?? "")) issues.push(`${label}: live demo URL ${LINK_MSG}.`);
        if (trim(p.imageSrc) && !isLink(p.imageSrc)) issues.push(`${label}: cover image ${LINK_MSG}.`);
      });
      break;
    }
    case "skills": {
      (value as ContentMap["skills"]).forEach((cat, i) => {
        const label = trim(cat.label) || `Category ${i + 1}`;
        if (!trim(cat.label) && cat.items.length === 0) return;
        if (!trim(cat.label)) issues.push(`Category ${i + 1}: add a label.`);
        cat.items.forEach((item, si) => {
          if (!trim(item.name)) issues.push(`${label} · skill ${si + 1}: add a name.`);
        });
      });
      break;
    }
    case "certifications": {
      (value as ContentMap["certifications"]).forEach((c, i) => {
        const label = trim(c.name) || `Certification ${i + 1}`;
        if (!filled(c.name, c.issuer, c.year, c.url ?? "", c.image ?? "")) return;
        if (!trim(c.name)) issues.push(`Certification ${i + 1}: add a name.`);
        if (trim(c.url ?? "") && !isLink(c.url ?? "")) issues.push(`${label}: credential URL ${LINK_MSG}.`);
        if (trim(c.image ?? "") && !isLink(c.image ?? "")) issues.push(`${label}: badge image ${LINK_MSG}.`);
      });
      break;
    }
    case "posts": {
      (value as ContentMap["posts"]).forEach((p, i) => {
        const label = trim(p.title) || `Post ${i + 1}`;
        if (!filled(p.title, p.excerpt, p.body ?? "", p.url ?? "")) return;
        if (!trim(p.title)) issues.push(`Post ${i + 1}: add a title.`);
        if (!trim(p.id)) issues.push(`${label}: add a slug.`);
        if (trim(p.url ?? "") && !isLink(p.url ?? "")) issues.push(`${label}: external link ${LINK_MSG}.`);
        if (trim(p.cover ?? "") && !isLink(p.cover ?? "")) issues.push(`${label}: cover image ${LINK_MSG}.`);
        if (p.readingMinutes != null && (p.readingMinutes < 1 || p.readingMinutes > 120)) {
          issues.push(`${label}: reading time must be between 1 and 120 minutes.`);
        }
      });
      break;
    }
    case "settings": {
      const s = value as ContentMap["settings"];
      if (!s.sectionOrder.some((sec) => sec.visible)) {
        issues.push("Keep at least one section visible.");
      }
      s.sectionOrder.forEach((sec, i) => {
        if (!trim(sec.label)) issues.push(`Section ${i + 1}: add a label.`);
      });
      (s.navLinks ?? []).forEach((link, i) => {
        const name = trim(link.label) ? link.label : `Nav link ${i + 1}`;
        if (!trim(link.label)) issues.push(`Nav link ${i + 1}: add a label.`);
        if (!trim(link.href)) issues.push(`${name}: add a link target.`);
      });
      break;
    }
    case "github": {
      const g = value as ContentMap["github"];
      if (!trim(g.user)) issues.push("Add the GitHub username.");
      break;
    }
    default:
      break;
  }
  return issues;
}
