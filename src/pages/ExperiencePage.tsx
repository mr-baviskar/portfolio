import { SectionPage } from "@/components/layout/SectionPage";
import { Experience } from "@/components/sections/Experience";

export function ExperiencePage() {
  return (
    <SectionPage
      title="Experience | Yash Baviskar"
      description="Professional experience of Yash Baviskar — cloud operations, Linux administration and DevOps."
      path="/experience"
      crumbs={[{ label: "home", href: "/" }, { label: "experience" }]}
    >
      <Experience />
    </SectionPage>
  );
}
