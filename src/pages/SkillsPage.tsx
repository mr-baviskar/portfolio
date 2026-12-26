import { SectionPage } from "@/components/layout/SectionPage";
import { TechCarousel } from "@/components/sections/TechCarousel";

/**
 * The Skills page reuses the exact "Skills & stacks." block from the home page
 * so the two stay in lockstep — here with the live filter enabled.
 */
export function SkillsPage() {
  return (
    <SectionPage
      title="Skills | Yash Baviskar"
      description="Technical skills of Yash Baviskar — AWS cloud platforms, Linux administration, DevOps tooling, infrastructure as code, containers and CI/CD."
      path="/skills"
      crumbs={[{ label: "home", href: "/" }, { label: "skills" }]}
    >
      <TechCarousel searchable />
    </SectionPage>
  );
}
