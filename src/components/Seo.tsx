import { useEffect } from "react";
import { useContent } from "@/content/ContentProvider";

interface SeoProps {
  /** Overrides meta.siteTitle when provided. */
  title?: string;
  description?: string;
  path?: string;
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

/** Points a `<link rel>` at `href`, creating it if missing. */
function setLink(rel: string, href: string) {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!link) {
    link = document.createElement("link");
    link.rel = rel;
    document.head.appendChild(link);
  }
  link.href = href;
  // The bundled default declares type="image/svg+xml"; drop it so the browser
  // sniffs uploaded png/jpeg/webp favicons correctly.
  link.removeAttribute("type");
}

/** Absolute OG image URL — uses the deployed origin so social crawlers resolve it. */
function ogImageUrl(): string {
  return `${window.location.origin}/og-image.png`;
}

/** Per-route document metadata, sourced from the editable `meta` content. */
export function Seo({ title, description, path }: SeoProps) {
  const { content } = useContent();
  const meta = content.meta;
  const finalTitle = title ?? meta.siteTitle;
  const finalDescription = description ?? meta.siteDescription;
  const customOgImage = meta.ogImage?.trim() || "";
  const favicon = meta.favicon?.trim() || "";

  useEffect(() => {
    const origin = window.location.origin;
    const url = path ? origin + path : origin + "/";
    const image = customOgImage || ogImageUrl();

    document.title = finalTitle;
    setMeta("name", "description", finalDescription);
    setMeta("property", "og:title", finalTitle);
    setMeta("property", "og:description", finalDescription);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", image);
    setMeta("property", "og:image:alt", finalTitle);
    setMeta("name", "twitter:title", finalTitle);
    setMeta("name", "twitter:description", finalDescription);
    setMeta("name", "twitter:image", image);
    setMeta("name", "twitter:image:alt", finalTitle);
    if (meta.keywords?.length) setMeta("name", "keywords", meta.keywords.join(", "));

    // Only the bundled default card is known to be 1200×630 / PNG.
    if (!customOgImage) {
      setMeta("property", "og:image:width", "1200");
      setMeta("property", "og:image:height", "630");
      setMeta("property", "og:image:type", "image/png");
    }

    if (favicon) {
      setLink("icon", favicon);
      // iOS home-screen icons need a raster image, so skip SVG favicons.
      if (!/\.svg(\?|$)/i.test(favicon)) setLink("apple-touch-icon", favicon);
    }

    if (path) {
      setLink("canonical", url);
    }
  }, [finalTitle, finalDescription, path, meta, customOgImage, favicon]);

  return null;
}
