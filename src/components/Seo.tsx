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

/** Per-route document metadata, sourced from the editable `meta` content. */
export function Seo({ title, description, path }: SeoProps) {
  const { content } = useContent();
  const meta = content.meta;
  const finalTitle = title ?? meta.siteTitle;
  const finalDescription = description ?? meta.siteDescription;

  useEffect(() => {
    document.title = finalTitle;
    setMeta("name", "description", finalDescription);
    setMeta("property", "og:description", finalDescription);
    setMeta("property", "og:title", finalTitle);
    setMeta("name", "twitter:title", finalTitle);
    setMeta("name", "twitter:description", finalDescription);
    if (meta.keywords?.length) setMeta("name", "keywords", meta.keywords.join(", "));
    if (meta.ogImage) setMeta("property", "og:image", meta.ogImage);

    if (path) {
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = window.location.origin + path;
    }
  }, [finalTitle, finalDescription, path, meta]);

  return null;
}
