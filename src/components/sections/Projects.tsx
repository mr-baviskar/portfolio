import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectCard } from "@/components/ui/ProjectCard";

export function Projects() {
  const { content } = useContent();
  const projects = content.projects;

  return (
    <section id="projects" className="relative scroll-mt-20 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader index="04" eyebrow="selected work" title="Projects" />
        <div className="mb-6 flex justify-end">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
          >
            view all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="no-scrollbar flex gap-5 overflow-x-auto px-6 pb-2">
        <div className="mx-auto flex max-w-full gap-5">
          {projects.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.05} className="shrink-0">
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
