import { z } from "zod";
import type { ContentKey } from "../src/content/types.js";
import { PROJECT_ANIMATIONS, PROJECT_THEMES } from "../src/content/types.js";

/** A relative path (/foo) or an absolute http(s) URL. */
const urlOrPath = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^(https?:\/\/|\/)/.test(v), "Must be an absolute URL or a path");

const optionalHttpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\//.test(v), "Must be an http(s) URL")
  .optional();

const email = z
  .string()
  .trim()
  .max(200)
  .refine((v) => v === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Invalid email address");

/*
 * Content schemas are intentionally permissive: every text field is optional
 * and only length-limited. The admin dashboard prunes blank rows before saving,
 * so the goal here is to never reject a legitimate edit — the owner should be
 * able to add and customise content freely without hitting validation errors.
 */
const socialLink = z.object({
  label: z.string().trim().max(40),
  href: z.string().trim().max(500),
});

const profileSchema = z.object({
  name: z.string().trim().max(120),
  wordmark: z.string().trim().max(40),
  roles: z.string().trim().max(160),
  taglineLine1: z.string().trim().max(200),
  taglineLine2: z.string().trim().max(200),
  location: z.string().trim().max(120),
  email,
  avatar: urlOrPath,
  resumePath: urlOrPath,
  resumeImage: urlOrPath.optional(),
  bio: z.array(z.string().trim().max(2000)).max(12),
  socials: z.array(socialLink).max(12),
  footerSocials: z.array(socialLink).max(12).default([]),
});

const metaSchema = z.object({
  siteTitle: z.string().trim().max(200),
  siteDescription: z.string().trim().max(400),
  keywords: z.array(z.string().trim().max(60)).max(30),
  ogImage: urlOrPath.optional(),
  favicon: urlOrPath.optional(),
});

const settingsSchema = z.object({
  defaultTheme: z.enum(["dark", "light", "system"]),
  accent: z.string().trim().max(40),
  sectionOrder: z
    .array(
      z.object({
        id: z.string().trim().max(40),
        label: z.string().trim().max(60),
        visible: z.boolean(),
      }),
    )
    .max(20),
  navLinks: z
    .array(
      z.object({
        label: z.string().trim().max(40),
        href: z.string().trim().max(200),
        visible: z.boolean(),
      }),
    )
    .max(20)
    .optional(),
  justifyText: z.boolean().optional(),
});

const experienceSchema = z
  .array(
    z.object({
      id: z.string().trim().max(60),
      company: z.string().trim().max(160),
      logo: urlOrPath.optional(),
      location: z.string().trim().max(160),
      website: optionalHttpUrl,
      current: z.boolean().optional(),
      positions: z
        .array(
          z.object({
            title: z.string().trim().max(160),
            period: z.string().trim().max(120),
            type: z.string().trim().max(80),
            description: z.string().trim().max(2000),
            responsibilities: z.array(z.string().trim().max(400)).max(20).optional(),
            tags: z.array(z.string().trim().max(60)).max(20).optional(),
          }),
        )
        .max(20),
    }),
  )
  .max(30);

const projectsSchema = z
  .array(
    z.object({
      id: z.string().trim().max(60),
      title: z.string().trim().max(160),
      description: z.string().trim().max(600),
      longDescription: z.string().trim().max(3000),
      imageSrc: urlOrPath,
      tags: z.array(z.string().trim().max(60)).max(30),
      detailTags: z.array(z.string().trim().max(60)).max(30).optional(),
      live: optionalHttpUrl,
      github: optionalHttpUrl,
      category: z.string().trim().max(80).optional(),
      featured: z.boolean().optional(),
      year: z.string().trim().max(40).optional(),
      role: z.string().trim().max(120).optional(),
      problem: z.string().trim().max(4000).optional(),
      solution: z.string().trim().max(4000).optional(),
      architecture: z.string().trim().max(6000).optional(),
      features: z.array(z.string().trim().max(300)).max(40).optional(),
      futureImprovements: z.array(z.string().trim().max(300)).max(40).optional(),
      // Accepts both the new { src, title, description, tags } shape and the
      // legacy plain-URL strings saved before gallery info shipped.
      screenshots: z
        .array(
          z.union([
            urlOrPath,
            z.object({
              src: urlOrPath,
              title: z.string().trim().max(120).optional(),
              description: z.string().trim().max(1000).optional(),
              tags: z.array(z.string().trim().max(40)).max(12).optional(),
            }),
          ]),
        )
        .max(20)
        .optional(),
      animation: z.enum(PROJECT_ANIMATIONS).optional(),
      theme: z.enum(PROJECT_THEMES).optional(),
    }),
  )
  .max(60);

const skillsSchema = z
  .array(
    z.object({
      label: z.string().trim().max(80),
      items: z
        .array(z.object({ name: z.string().trim().max(80), icon: z.string().trim().max(40) }))
        .max(40),
    }),
  )
  .max(20);

const educationSchema = z
  .array(
    z.object({
      institution: z.string().trim().max(200),
      detail: z.string().trim().max(120),
      years: z.string().trim().max(60),
    }),
  )
  .max(20);

const servicesSchema = z
  .array(
    z.object({
      title: z.string().trim().max(120),
      description: z.string().trim().max(1000),
      points: z.array(z.string().trim().max(200)).max(12).optional(),
    }),
  )
  .max(20);

const certificationsSchema = z
  .array(
    z.object({
      name: z.string().trim().max(200),
      issuer: z.string().trim().max(160),
      year: z.string().trim().max(60),
      url: optionalHttpUrl,
      image: urlOrPath.optional(),
    }),
  )
  .max(40);

const journeySchema = z
  .array(
    z.object({
      year: z.string().trim().max(40),
      suffix: z.string().trim().max(40).optional(),
      description: z.string().trim().max(1000),
    }),
  )
  .max(30);

const postsSchema = z
  .array(
    z.object({
      id: z.string().trim().max(80),
      title: z.string().trim().max(200),
      excerpt: z.string().trim().max(600),
      date: z.string().trim().max(40),
      url: optionalHttpUrl,
      body: z.string().max(100000).optional(),
      cover: urlOrPath.optional(),
      category: z.string().trim().max(80).optional(),
      tags: z.array(z.string().trim().max(60)).max(20).optional(),
      featured: z.boolean().optional(),
      readingMinutes: z.number().int().min(1).max(120).optional(),
    }),
  )
  .max(200);

const contactSchema = z.object({
  heading: z.string().trim().max(120),
  blurb: z.string().trim().max(600),
  email,
});

const footerSchema = z.object({ note: z.string().trim().max(200) });

const githubSchema = z.object({
  user: z.string().trim().max(120),
  total: z.number().int().min(0).max(1_000_000),
  months: z
    .array(
      z.object({
        label: z.string().trim().max(40),
        value: z.number().int().min(0).max(1_000_000),
      }),
    )
    .max(24),
});

export const contentSchemas: Record<ContentKey, z.ZodTypeAny> = {
  meta: metaSchema,
  profile: profileSchema,
  settings: settingsSchema,
  experience: experienceSchema,
  projects: projectsSchema,
  skills: skillsSchema,
  services: servicesSchema,
  education: educationSchema,
  certifications: certificationsSchema,
  journey: journeySchema,
  posts: postsSchema,
  contact: contactSchema,
  footer: footerSchema,
  github: githubSchema,
};

export const loginSchema = z
  .object({
    password: z
      .string({ error: "Password must be text" })
      .min(1, "Password is required")
      .max(200, "Password is too long")
      // Control characters are never valid in a password and can be used for
      // log/header injection — reject them outright.
      .refine((v) => !/[\u0000-\u001f\u007f]/.test(v), "Invalid characters in password"),
  })
  .strict();

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const contactFormSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().max(200).refine((v) => EMAIL_RE.test(v), "Invalid email address"),
  message: z.string().trim().min(1).max(5000),
  company: z.string().max(200).optional(), // honeypot
});

/** Uploads accepted for project screenshots / avatar / resume. */
export const ALLOWED_UPLOAD_MIME = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
] as const;

export const mediaSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  mime: z.enum(ALLOWED_UPLOAD_MIME),
  dataBase64: z.string().min(1),
});

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

/** Sniff magic bytes so a spoofed Content-Type cannot smuggle another format. */
export function sniffMime(buf: Buffer): string | null {
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.length >= 6 && (buf.subarray(0, 6).toString("ascii") === "GIF87a" || buf.subarray(0, 6).toString("ascii") === "GIF89a")) {
    return "image/gif";
  }
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return "image/webp";
  }
  if (buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-") return "application/pdf";
  return null;
}
