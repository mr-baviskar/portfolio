import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectCard } from "@/components/ui/ProjectCard";

export function Projects() {
  const { content } = useContent();
  const projects = content.projects.slice(0, 6);

  return (
    <section id="projects" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          index="05"
          eyebrow="selected work"
          title="Projects"
          note="A few hands-on builds across cloud infrastructure, automation and observability."
          className="mb-0"
        />
        <Link
          to="/projects"
          className="mb-1 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
        >
          view all
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.05} className="h-full">
            <ProjectCard project={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
