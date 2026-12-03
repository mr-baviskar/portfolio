import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";
import { env } from "./env";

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

export async function verifyPassword(plain: string): Promise<boolean> {
  if (env.adminPasswordHash) return bcrypt.compare(plain, env.adminPasswordHash);
  if (!env.isProd && env.adminPassword) return safeEqual(plain, env.adminPassword);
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
