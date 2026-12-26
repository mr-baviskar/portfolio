import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Turns an uploaded-media URL (`/api/media/<id>`) into its viewer route
 * (`/media/<id>`) so links the app itself opens go straight to the styled
 * viewer instead of the raw file. Any other URL is returned untouched.
 */
export function mediaViewerHref(href: string): string {
  const match = /^\/api\/media\/([^/?#]+)/.exec(href);
  return match ? `/media/${match[1]}` : href;
}
