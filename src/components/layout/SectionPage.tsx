import type { ReactNode } from "react";
import { Seo } from "@/components/Seo";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { Footer } from "@/components/layout/Footer";

interface SectionPageProps {
  title: string;
  description?: string;
  path: string;
  crumbs: Crumb[];
  children: ReactNode;
}

/**
 * Shared shell for the standalone pages that render a single portfolio
 * section (About, Experience, Skills, Contact). It adds per-route metadata,
 * a breadcrumb trail and the footer around the reused section component.
 */
export function SectionPage({ title, description, path, crumbs, children }: SectionPageProps) {
  return (
    <>
      <Seo title={title} description={description} path={path} />
      {/* Visually-hidden h1 keeps the document outline valid — the section
          itself renders the visible heading. */}
      <h1 className="sr-only">{title}</h1>
      <div className="relative z-10 mx-auto max-w-6xl px-6 pt-28">
        <Breadcrumbs items={crumbs} />
      </div>
      {children}
      <Footer />
    </>
  );
}
