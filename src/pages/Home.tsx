import { Fragment, type ReactNode } from "react";
import { Seo } from "@/components/Seo";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { TechCarousel } from "@/components/sections/TechCarousel";
import { Projects } from "@/components/sections/Projects";
import { Certifications } from "@/components/sections/Certifications";
import { Contact } from "@/components/sections/Contact";
import { SectionRail } from "@/components/layout/SectionRail";
import { useContent } from "@/content/ContentProvider";

/**
 * Home section order — Navbar → Hero → About → Experience → Tech carousel →
 * Projects → Certifications → Contact (no Services or Blog).
 */
const SECTION_MAP: Record<string, ReactNode> = {
  hero: <Hero />,
  about: <About />,
  experience: <Experience />,
  tech: <TechCarousel />,
  projects: <Projects />,
  certifications: <Certifications />,
  contact: <Contact />,
};

export function Home() {
  const { content } = useContent();
  const order = content.settings.sectionOrder;

  return (
    <>
      <Seo path="/" />
      <div className="relative">
        <SectionRail />
        {order
          .filter((s) => s.visible && SECTION_MAP[s.id])
          .map((s) => (
            <Fragment key={s.id}>{SECTION_MAP[s.id]}</Fragment>
          ))}
      </div>
    </>
  );
}
