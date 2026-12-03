import { Link } from "react-router-dom";
import { ArrowRight, Folder } from "lucide-react";
import { projects } from "@/data/projects";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard } from "@/components/ui/ProjectCard";

export function Projects() {
  return (
    <section id="projects" className="relative overflow-hidden py-20">
      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <Reveal y={20}>
          <div className="mb-8 flex items-end justify-between md:mb-12">
            <h2 className="flex items-center gap-2 font-grotesk text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              <Folder className="h-6 w-6 fill-foreground" /> Projects
            </h2>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-base text-muted-foreground transition-colors hover:text-foreground"
            >
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>

      <div className="no-scrollbar flex gap-5 overflow-x-auto px-6 pb-4">
        <div className="mx-auto flex max-w-full gap-5">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
