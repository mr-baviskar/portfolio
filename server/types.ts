import type { Request } from "express";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** True when the request carries a valid owner session cookie. */
      isOwner?: boolean;
    }
  }
}

export type { Request };
