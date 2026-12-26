import type { ComponentType } from "react";
import {
  BookOpen,
  Calendar,
  Codepen,
  Dribbble,
  Facebook,
  Figma,
  Gitlab,
  Globe,
  Instagram,
  Link2,
  MapPin,
  MessageCircle,
  Music2,
  Phone,
  Rss,
  Slack,
  Twitch,
  Video,
  Youtube,
} from "lucide-react";
import {
  BehanceIcon,
  BlueskyIcon,
  DevToIcon,
  DiscordIcon,
  GithubIcon,
  HashnodeIcon,
  KaggleIcon,
  LeetCodeIcon,
  LinkedinIcon,
  MastodonIcon,
  MediumIcon,
  NotionIcon,
  NpmIcon,
  OutlookIcon,
  PinterestIcon,
  ProductHuntIcon,
  RedditIcon,
  SnapchatIcon,
  StackOverflowIcon,
  SubstackIcon,
  TelegramIcon,
  ThreadsIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/ui/icons";

/** Every glyph used for a contact/social link — brand SVGs and Lucide alike. */
export type SocialGlyph = ComponentType<{ className?: string }>;

/**
 * Ordered matchers — the first keyword found in a link's `href` or `label`
 * wins, so specific platforms are listed before generic words. Add a row here
 * to teach the portfolio a new platform; nothing needs to be stored per-link.
 */
const MATCHERS: { keys: string[]; name: string; icon: SocialGlyph }[] = [
  { keys: ["github"], name: "GitHub", icon: GithubIcon },
  { keys: ["gitlab"], name: "GitLab", icon: Gitlab },
  { keys: ["bitbucket"], name: "Bitbucket", icon: Gitlab },
  { keys: ["linkedin"], name: "LinkedIn", icon: LinkedinIcon },
  { keys: ["x.com", "twitter"], name: "X", icon: XIcon },
  { keys: ["t.me", "telegram"], name: "Telegram", icon: TelegramIcon },
  { keys: ["discord"], name: "Discord", icon: DiscordIcon },
  { keys: ["whatsapp", "wa.me"], name: "WhatsApp", icon: WhatsAppIcon },
  { keys: ["instagram", "instagr.am"], name: "Instagram", icon: Instagram },
  { keys: ["facebook", "fb.com", "fb.me"], name: "Facebook", icon: Facebook },
  { keys: ["youtube", "youtu.be"], name: "YouTube", icon: Youtube },
  { keys: ["tiktok"], name: "TikTok", icon: TikTokIcon },
  { keys: ["snapchat"], name: "Snapchat", icon: SnapchatIcon },
  { keys: ["threads"], name: "Threads", icon: ThreadsIcon },
  { keys: ["bluesky", "bsky"], name: "Bluesky", icon: BlueskyIcon },
  { keys: ["mastodon"], name: "Mastodon", icon: MastodonIcon },
  { keys: ["pinterest"], name: "Pinterest", icon: PinterestIcon },
  { keys: ["reddit"], name: "Reddit", icon: RedditIcon },
  { keys: ["medium"], name: "Medium", icon: MediumIcon },
  { keys: ["dev.to", "devto"], name: "DEV", icon: DevToIcon },
  { keys: ["hashnode"], name: "Hashnode", icon: HashnodeIcon },
  { keys: ["substack"], name: "Substack", icon: SubstackIcon },
  { keys: ["stackoverflow", "stack overflow", "stackexchange", "stackapps"], name: "Stack Overflow", icon: StackOverflowIcon },
  { keys: ["npmjs", "npm"], name: "npm", icon: NpmIcon },
  { keys: ["leetcode"], name: "LeetCode", icon: LeetCodeIcon },
  { keys: ["kaggle"], name: "Kaggle", icon: KaggleIcon },
  { keys: ["notion"], name: "Notion", icon: NotionIcon },
  { keys: ["behance"], name: "Behance", icon: BehanceIcon },
  { keys: ["dribbble"], name: "Dribbble", icon: Dribbble },
  { keys: ["figma"], name: "Figma", icon: Figma },
  { keys: ["codepen"], name: "CodePen", icon: Codepen },
  { keys: ["producthunt", "indiehackers"], name: "Product Hunt", icon: ProductHuntIcon },
  { keys: ["twitch"], name: "Twitch", icon: Twitch },
  { keys: ["slack"], name: "Slack", icon: Slack },
  { keys: ["signal", "matrix", "wechat", "messenger"], name: "Chat", icon: MessageCircle },
  { keys: ["calendly", "cal.com", "book a call", "schedule", "calendars"], name: "Book a call", icon: Calendar },
  { keys: ["vimeo", "loom"], name: "Video", icon: Video },
  { keys: ["spotify", "soundcloud", "music"], name: "Music", icon: Music2 },
  { keys: ["maps.app", "google.com/maps", "location", "address"], name: "Location", icon: MapPin },
  { keys: ["tel:", "phone", "mobile", "call"], name: "Phone", icon: Phone },
  { keys: ["mailto:", "email", "gmail", "e-mail", "outlook", "hotmail"], name: "Email", icon: OutlookIcon },
  // Generic fallbacks — only reached when nothing specific matched above.
  { keys: ["blog", "newsletter", "articles", "writing"], name: "Blog", icon: BookOpen },
  { keys: ["rss", "feed"], name: "RSS", icon: Rss },
];

/**
 * Resolves the icon for a contact/social link automatically from its URL and
 * (optionally) label — no manual icon field is ever stored or chosen. Typing a
 * URL like `https://dev.to` or the word "Medium" in the label is enough.
 */
export function socialIcon(href: string, label = ""): SocialGlyph {
  const haystack = `${href} ${label}`.toLowerCase();
  for (const { keys, icon } of MATCHERS) {
    if (keys.some((k) => haystack.includes(k))) return icon;
  }
  // Any real http(s) link without a recognised platform reads as a website.
  if (/https?:\/\//.test(haystack) || haystack.includes("www.")) return Globe;
  return Link2;
}

/** The bare hostname of a link, without a leading `www.`. */
function hostOf(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * The platform name a link resolves to — "GitHub", "LinkedIn", "Email"… — from
 * the same matchers as the icon. Falls back to the owner's label and finally to
 * the link's own hostname, so every row always has a heading on the left.
 */
export function socialName(href: string, label = ""): string {
  const haystack = `${href} ${label}`.toLowerCase();
  for (const { keys, name } of MATCHERS) {
    if (keys.some((k) => haystack.includes(k))) return name;
  }
  const text = (label ?? "").trim();
  if (text) return text;
  return hostOf(href) || "Link";
}

/** The username / handle / address a link points at, e.g. "mr-baviskar" or "@you". */
function deriveHandle(href: string): string {
  const raw = (href ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith("mailto:")) return raw.slice(7).split(/[?#]/)[0];
  if (raw.startsWith("tel:")) return raw.slice(4);
  try {
    const url = new URL(raw);
    const last = url.pathname.split("/").filter(Boolean).pop();
    if (last) return decodeURIComponent(last);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return raw;
  }
}

/**
 * The value shown on the right of a contact row. Prefers the owner's own label
 * — that is where a custom handle such as "@darkspacepirate" lives — but when
 * it is blank, or merely repeats the platform name, the handle is derived from
 * the URL instead, so the row never reads "Discord · Discord".
 */
export function socialValue(href: string, label = ""): string {
  const text = (label ?? "").trim();
  if (text && text.toLowerCase() !== socialName(href, label).toLowerCase()) return text;
  return deriveHandle(href);
}

/** Platforms offered as one-click shortcuts in the admin profile editor. */
export const SOCIAL_PRESETS: { label: string; href: string; icon: SocialGlyph }[] = [
  { label: "GitHub", href: "https://github.com/", icon: GithubIcon },
  { label: "LinkedIn", href: "https://linkedin.com/in/", icon: LinkedinIcon },
  { label: "X", href: "https://x.com/", icon: XIcon },
  { label: "Instagram", href: "https://instagram.com/", icon: Instagram },
  { label: "YouTube", href: "https://youtube.com/@", icon: Youtube },
  { label: "Medium", href: "https://medium.com/@", icon: MediumIcon },
  { label: "DEV", href: "https://dev.to/", icon: DevToIcon },
  { label: "Hashnode", href: "https://hashnode.com/@", icon: HashnodeIcon },
  { label: "Substack", href: "https://substack.com/@", icon: SubstackIcon },
  { label: "Reddit", href: "https://reddit.com/user/", icon: RedditIcon },
  { label: "Stack Overflow", href: "https://stackoverflow.com/users/", icon: StackOverflowIcon },
  { label: "Telegram", href: "https://t.me/", icon: TelegramIcon },
  { label: "Discord", href: "https://discord.gg/", icon: DiscordIcon },
  { label: "WhatsApp", href: "https://wa.me/", icon: WhatsAppIcon },
  { label: "Email", href: "mailto:", icon: OutlookIcon },
];
