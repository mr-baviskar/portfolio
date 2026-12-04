import type { ComponentType } from "react";
import {
  BookOpen,
  Calendar,
  Codepen,
  Database,
  Dribbble,
  Facebook,
  Figma,
  Gitlab,
  Globe,
  Instagram,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Mountain,
  Music2,
  Package,
  Palette,
  Phone,
  Rss,
  Slack,
  Twitch,
  Video,
  Youtube,
} from "lucide-react";
import {
  DiscordIcon,
  GithubIcon,
  LinkedinIcon,
  TelegramIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/ui/icons";

/** Every glyph used for a contact/social link — brand SVGs and Lucide alike. */
export type SocialGlyph = ComponentType<{ className?: string }>;

/**
 * Ordered matchers — the first keyword found in a link's `href` or `label`
 * wins, so specific domains are listed before generic words. Add a row here to
 * teach the portfolio a new platform; nothing needs to be stored per-link.
 */
const MATCHERS: { keys: string[]; icon: SocialGlyph }[] = [
  { keys: ["github"], icon: GithubIcon },
  { keys: ["linkedin"], icon: LinkedinIcon },
  { keys: ["x.com", "twitter"], icon: XIcon },
  { keys: ["t.me", "telegram"], icon: TelegramIcon },
  { keys: ["discord"], icon: DiscordIcon },
  { keys: ["whatsapp", "wa.me"], icon: WhatsAppIcon },
  { keys: ["instagram", "instagr.am"], icon: Instagram },
  { keys: ["facebook", "fb.com", "fb.me"], icon: Facebook },
  { keys: ["youtube", "youtu.be"], icon: Youtube },
  { keys: ["gitlab"], icon: Gitlab },
  { keys: ["bitbucket"], icon: Gitlab },
  { keys: ["twitch"], icon: Twitch },
  { keys: ["slack"], icon: Slack },
  { keys: ["figma"], icon: Figma },
  { keys: ["dribbble"], icon: Dribbble },
  { keys: ["codepen"], icon: Codepen },
  { keys: ["behance"], icon: Palette },
  { keys: ["medium", "substack", "hashnode", "dev.to", "devto", "blog"], icon: BookOpen },
  { keys: ["stackoverflow", "stack overflow", "stackexchange", "stackapps"], icon: Database },
  { keys: ["npmjs", "npm"], icon: Package },
  { keys: ["rss", "feed"], icon: Rss },
  {
    keys: ["mastodon", "threads", "bluesky", "bsky", "signal", "matrix", "wechat", "messenger"],
    icon: MessageCircle,
  },
  { keys: ["calendly", "cal.com", "book a call", "schedule"], icon: Calendar },
  { keys: ["vimeo", "loom"], icon: Video },
  { keys: ["spotify", "soundcloud", "music"], icon: Music2 },
  { keys: ["producthunt", "indiehackers"], icon: Mountain },
  { keys: ["maps.app", "google.com/maps", "location", "address"], icon: MapPin },
  { keys: ["tel:", "phone", "mobile", "call"], icon: Phone },
  { keys: ["mailto:", "email", "gmail", "e-mail"], icon: Mail },
];

/**
 * Resolves the icon for a contact/social link automatically from its URL and
 * (optionally) label — no manual icon field is ever stored or chosen.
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

/** Platforms offered as one-click shortcuts in the admin profile editor. */
export const SOCIAL_PRESETS: { label: string; href: string; icon: SocialGlyph }[] = [
  { label: "GitHub", href: "https://github.com/", icon: GithubIcon },
  { label: "LinkedIn", href: "https://linkedin.com/in/", icon: LinkedinIcon },
  { label: "X", href: "https://x.com/", icon: XIcon },
  { label: "Instagram", href: "https://instagram.com/", icon: Instagram },
  { label: "Telegram", href: "https://t.me/", icon: TelegramIcon },
  { label: "Discord", href: "https://discord.gg/", icon: DiscordIcon },
  { label: "WhatsApp", href: "https://wa.me/", icon: WhatsAppIcon },
  { label: "YouTube", href: "https://youtube.com/@", icon: Youtube },
  { label: "Email", href: "mailto:", icon: Mail },
];
