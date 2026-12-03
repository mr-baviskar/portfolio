import { Seo } from "@/components/Seo";
import { BlueprintPattern } from "@/components/layout/BlueprintPattern";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Contact } from "@/components/sections/Contact";

export function Home() {
  return (
    <>
      <Seo
        title="Yash Baviskar"
        description="Junior Cloud Support Engineer and aspiring Cloud & DevOps Engineer. AWS, Linux, Docker, Terraform, CI/CD."
        path="/"
      />
      <div className="relative">
        <BlueprintPattern />
        <div className="relative z-10">
          <Hero />
          <About />
          <Experience />
          <Skills />
        </div>
      </div>
      <Projects />
      <Contact />
      <Footer />
    </>
  );
}
