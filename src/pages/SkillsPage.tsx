import { SectionPage } from "@/components/layout/SectionPage";
import { Skills } from "@/components/sections/Skills";

export function SkillsPage() {
  return (
    <SectionPage
      title="Skills | Yash Baviskar"
      description="Technical skills of Yash Baviskar — AWS cloud platforms, Linux administration, DevOps tooling, infrastructure as code, containers and CI/CD."
      path="/skills"
      crumbs={[{ label: "home", href: "/" }, { label: "skills" }]}
    >
      <Skills />
    </SectionPage>
  );
}
