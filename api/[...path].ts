import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createApp } from "../server/app.js";

// Single serverless entry point. `vercel.json` routes every /api/* request here,
// preserving the path, so the shared Express router handles it unchanged.
const app = createApp();

export default function handler(req: VercelRequest, res: VercelResponse) {
  return (app as unknown as (req: VercelRequest, res: VercelResponse) => void)(req, res);
}
