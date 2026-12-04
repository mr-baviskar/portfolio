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

/** Absolute OG image URL — uses the deployed origin so social crawlers resolve it. */
function ogImageUrl(): string {
  const origin = window.location.origin;
  return `${origin}/og-image.png`;
}

/** Per-route document metadata, sourced from the editable `meta` content. */
export function Seo({ title, description, path }: SeoProps) {
  const { content } = useContent();
  const meta = content.meta;
  const finalTitle = title ?? meta.siteTitle;
  const finalDescription = description ?? meta.siteDescription;

  useEffect(() => {
    const origin = window.location.origin;
    const url = path ? origin + path : origin + "/";

    document.title = finalTitle;
    setMeta("name", "description", finalDescription);
    setMeta("property", "og:title", finalTitle);
    setMeta("property", "og:description", finalDescription);
    setMeta("property", "og:url", url);
    setMeta("property", "og:image", ogImageUrl());
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta("property", "og:image:alt", finalTitle);
    setMeta("name", "twitter:title", finalTitle);
    setMeta("name", "twitter:description", finalDescription);
    setMeta("name", "twitter:image", ogImageUrl());
    setMeta("name", "twitter:image:alt", finalTitle);
    if (meta.keywords?.length) setMeta("name", "keywords", meta.keywords.join(", "));
    if (meta.ogImage) setMeta("property", "og:image", meta.ogImage);

    if (path) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = url;
    }
  }, [finalTitle, finalDescription, path, meta]);

  return null;
}
