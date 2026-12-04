import { Fragment, type ReactNode } from "react";
import { Seo } from "@/components/Seo";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Services } from "@/components/sections/Services";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { LatestPosts } from "@/components/sections/LatestPosts";
import { Contact } from "@/components/sections/Contact";
import { useContent } from "@/content/ContentProvider";

/** Sections that can be shown/hidden and reordered from the admin dashboard. */
const SECTION_MAP: Record<string, ReactNode> = {
  hero: <Hero />,
  about: <About />,
  experience: <Experience />,
  services: <Services />,
  tech: <Skills />,
  projects: <Projects />,
  contact: <Contact />,
};

export function Home() {
  const { content } = useContent();
  const order = content.settings.sectionOrder;

  return (
    <>
      <Seo path="/" />
      <div className="relative">
        {order
          .filter((s) => s.visible && SECTION_MAP[s.id])
          .map((s) => (
            <Fragment key={s.id}>{SECTION_MAP[s.id]}</Fragment>
          ))}
        <LatestPosts />
      </div>
      <Footer />
    </>
  );
}
