import type { ContentKey, ContentMap, GalleryItem } from "@/content/types";

/** True when a value holds no user-entered text. */
const has = (v: unknown): boolean => typeof v === "string" && v.trim() !== "";

/**
 * Drops empty/placeholder rows from a section just before it is saved.
 *
 * Each editor inserts a blank row when the owner clicks "add …". Without this,
 * a freshly-added blank row would fail server-side validation and the whole
 * save would be rejected — which is why "add + save" used to error out. Pruning
 * keeps the save resilient: blank rows are simply discarded.
 */
export function pruneDraft<K extends ContentKey>(key: K, value: ContentMap[K]): ContentMap[K] {
  switch (key) {
    case "profile": {
      const v = value as ContentMap["profile"];
      return {
        ...v,
        bio: v.bio.filter(has),
        socials: v.socials.filter((s) => has(s.label) || has(s.href)),
        footerSocials: (v.footerSocials ?? []).filter((s) => has(s.label) || has(s.href)),
      } as ContentMap[K];
    }
    case "experience": {
      const v = (value as ContentMap["experience"])
        .map((c) => ({
          ...c,
          logo: has(c.logo) ? c.logo!.trim() : undefined,
          positions: c.positions
            .map((p) => ({ ...p, responsibilities: p.responsibilities?.filter(has) }))
            .filter((p) => has(p.title) || has(p.description) || has(p.period)),
        }))
        .filter(
          (c) => has(c.company) || has(c.location) || has(c.website) || c.positions.length > 0,
        );
      return v as ContentMap[K];
    }
    case "projects": {
      const v = (value as ContentMap["projects"])
        .map((p) => ({
          ...p,
          tags: p.tags.filter(has),
          detailTags: p.detailTags?.filter(has),
          features: p.features?.filter(has),
          futureImprovements: p.futureImprovements?.filter(has),
          screenshots: (p.screenshots as unknown as (GalleryItem | string)[] | undefined)
            ?.map((s) => (typeof s === "string" ? { src: s } : s))
            .filter((s) => has(s.src))
            .map((s) => ({ ...s, tags: s.tags?.filter(has) })),
        }))
        .filter(
          (p) =>
            has(p.title) ||
            has(p.description) ||
            has(p.longDescription) ||
            has(p.imageSrc) ||
            p.tags.length > 0,
        );
      return v as ContentMap[K];
    }
    case "skills": {
      const v = (value as ContentMap["skills"])
        .map((c) => ({ ...c, items: c.items.filter((i) => has(i.name)) }))
        .filter((c) => has(c.label) || c.items.length > 0);
      return v as ContentMap[K];
    }
    case "education": {
      const v = (value as ContentMap["education"]).filter(
        (e) => has(e.institution) || has(e.detail) || has(e.years),
      );
      return v as ContentMap[K];
    }
    case "services": {
      const v = (value as ContentMap["services"])
        .map((s) => ({ ...s, points: s.points?.map((p) => p.trim()).filter(has) }))
        .filter((s) => has(s.title) || has(s.description));
      return v as ContentMap[K];
    }
    case "certifications": {
      const v = (value as ContentMap["certifications"]).filter(
        (c) => has(c.name) || has(c.issuer) || has(c.year),
      );
      return v as ContentMap[K];
    }
    case "journey": {
      const v = (value as ContentMap["journey"]).filter((j) => has(j.year) || has(j.description));
      return v as ContentMap[K];
    }
    case "posts": {
      const v = (value as ContentMap["posts"])
        .map((p) => ({ ...p, tags: p.tags?.filter(has) }))
        .filter((p) => has(p.title) || has(p.excerpt) || has(p.url) || has(p.body));
      return v as ContentMap[K];
    }
    case "github": {
      const v = value as ContentMap["github"];
      return { ...v, months: v.months.filter((m) => has(m.label)) } as ContentMap[K];
    }
    default:
      return value;
  }
}
