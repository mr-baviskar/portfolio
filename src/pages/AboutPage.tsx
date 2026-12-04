import { SectionPage } from "@/components/layout/SectionPage";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";

export function AboutPage() {
  return (
    <SectionPage
      title="About | Yash Baviskar"
      description="Background, education and journey of Yash Baviskar — a Junior Cloud Support Engineer and aspiring Cloud & DevOps Engineer."
      path="/about"
      crumbs={[{ label: "home", href: "/" }, { label: "about" }]}
    >
      <About />
      <Skills />
    </SectionPage>
  );
}
