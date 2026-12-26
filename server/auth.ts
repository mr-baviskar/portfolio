import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";
import { env } from "./env.js";
import { getAdminPasswordHash } from "./db.js";

const COOKIE_NAME = "yb_session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const secret = new TextEncoder().encode(env.sessionSecret);

/** Constant-time string comparison for the dev plaintext fallback. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * A real bcrypt hash compared against when no credential is configured, so a
 * "not configured" response takes the same time as a wrong password and cannot
 * be used as an oracle. Computed once, lazily.
 */
let dummyHashPromise: Promise<string> | null = null;
function dummyHash(): Promise<string> {
  dummyHashPromise ??= bcrypt.hash("timing-equalizer", 10);
  return dummyHashPromise;
}

/**
 * Verifies the admin password. Priority:
 *   1. hash stored in the database (admin_credentials) — set via SQL /
 *      `npm run set-password`, so it can be rotated without a redeploy;
 *   2. ADMIN_PASSWORD_HASH env var (fallback if the DB row is absent);
 *   3. ADMIN_PASSWORD plaintext (development only).
 */
export async function verifyPassword(plain: string): Promise<boolean> {
  const hash = (await getAdminPasswordHash()) ?? env.adminPasswordHash;
  if (hash) return bcrypt.compare(plain, hash);
  if (!env.isProd && env.adminPassword) return safeEqual(plain, env.adminPassword);
  await bcrypt.compare(plain, await dummyHash()); // burn equivalent time
  return false;
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ role: "owner" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("owner")
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function isValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload.role === "owner";
  } catch {
    return false;
  }
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: env.isProd,
    path: "/",
    maxAge: MAX_AGE_MS,
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

/** Populates `req.isOwner` from the session cookie (never blocks). */
export async function attachOwner(req: Request, _res: Response, next: NextFunction) {
  const token = (req.cookies as Record<string, string> | undefined)?.[COOKIE_NAME];
  req.isOwner = await isValidSession(token);
  next();
}

/** Blocks any request that is not an authenticated owner. */
export function requireOwner(req: Request, res: Response, next: NextFunction) {
  if (req.isOwner) return next();
  return res.status(401).json({ error: "Unauthorized" });
}

export const SESSION_COOKIE = COOKIE_NAME;
