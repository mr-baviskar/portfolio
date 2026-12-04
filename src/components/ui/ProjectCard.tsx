import { ArrowUpRight, Github } from "lucide-react";
import type { ProjectContent } from "@/content/types";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/utils";

export function ProjectCard({
  project,
  className,
}: {
  project: ProjectContent;
  className?: string;
}) {
  return (
    <article
      id={project.id}
      className={cn(
        "group surface card-hover flex h-full w-full flex-col overflow-hidden",
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-secondary">
        {project.imageSrc ? (
          <img
            src={project.imageSrc}
            alt={`${project.title} preview`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-secondary">
            <span className="font-grotesk text-2xl font-bold text-muted-foreground/50">
              {project.title.slice(0, 2).toUpperCase() || "PR"}
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-grotesk text-lg font-bold tracking-tight text-foreground">
            {project.title}
          </h3>
          <div className="flex items-center gap-3 pt-0.5">
            {project.github ? (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} GitHub repository`}
                className="text-muted-foreground transition-colors hover:text-brand"
              >
                <Github className="h-4 w-4" />
              </a>
            ) : null}
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live demo`}
                className="text-muted-foreground transition-colors hover:text-brand"
              >
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {project.tags.slice(0, 5).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </div>
    </article>
  );
}
