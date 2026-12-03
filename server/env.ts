import { z } from "zod";

// Load .env for local development (Node >= 20.12 exposes process.loadEnvFile).
try {
  process.loadEnvFile?.(".env");
} catch {
  /* .env is optional (production injects real env vars) */
}

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_SECRET: z.string().min(16).optional(),
  ADMIN_PASSWORD_HASH: z.string().optional(),
  ADMIN_PASSWORD: z.string().optional(),
  ALLOWED_ORIGIN: z.string().optional(),
  PUBLIC_SITE_URL: z.string().optional(),
  CONTACT_EMAIL: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  · ${i.path.join(".")}: ${i.message}`).join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

const raw = parsed.data;
const isProd = raw.NODE_ENV === "production";

if (isProd) {
  // SESSION_SECRET must be stable so cookies verify across instances.
  // The admin password may come from the database (admin_credentials), so an
  // env hash is optional — but one of the two must be configured.
  const missing: string[] = [];
  if (!raw.SESSION_SECRET) missing.push("SESSION_SECRET");
  if (missing.length) {
    throw new Error(
      `Missing required production environment variables: ${missing.join(", ")}.`,
    );
  }
}

// In development, fall back to an ephemeral secret so the API still boots.
const sessionSecret =
  raw.SESSION_SECRET ?? `dev-only-insecure-secret-${Math.random().toString(36).slice(2)}`;

if (!raw.SESSION_SECRET) {
  // eslint-disable-next-line no-console
  console.warn("[env] SESSION_SECRET not set — using an ephemeral development secret.");
}
if (!raw.ADMIN_PASSWORD_HASH && !raw.ADMIN_PASSWORD) {
  // eslint-disable-next-line no-console
  console.warn(
    "[env] No ADMIN_PASSWORD_HASH in the environment — the admin password will " +
      "be read from the database (admin_credentials). Set it with " +
      "`npm run set-password -- \"...\"` or the SQL in migrations/002_*.sql.",
  );
}

export const env = {
  nodeEnv: raw.NODE_ENV,
  isProd,
  databaseUrl: raw.DATABASE_URL,
  sessionSecret,
  adminPasswordHash: raw.ADMIN_PASSWORD_HASH,
  adminPassword: raw.ADMIN_PASSWORD,
  allowedOrigin: raw.ALLOWED_ORIGIN,
  publicSiteUrl: raw.PUBLIC_SITE_URL,
  contactEmail: raw.CONTACT_EMAIL,
  resendApiKey: raw.RESEND_API_KEY,
  resendFrom: raw.RESEND_FROM,
} as const;
