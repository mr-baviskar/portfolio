import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Github } from "lucide-react";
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
      className={cn("group surface card-hover relative flex h-full w-full flex-col overflow-hidden", className)}
    >
      <Link
        to={`/projects/${project.id}`}
        aria-label={`${project.title} — view project`}
        className="relative block aspect-[16/10] overflow-hidden border-b border-border bg-secondary"
      >
        {project.imageSrc ? (
          <img
            src={project.imageSrc}
            alt={`${project.title} preview`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-background via-muted to-background">
            {/* Decorative grid + glow for projects without a cover image */}
            <span
              className="absolute inset-0 opacity-40"
              style={{
                backgroundImage:
                  "linear-gradient(hsl(var(--brand)/0.12) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--brand)/0.12) 1px, transparent 1px)",
                backgroundSize: "26px 26px",
              }}
            />
            <span className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand/15 blur-2xl" />
            <span className="relative font-grotesk text-3xl font-bold text-foreground/70">
              {project.title.slice(0, 2).toUpperCase() || "PR"}
            </span>
          </span>
        )}
        {project.featured ? (
          <span className="absolute right-3 top-3 rounded-full border border-brand/40 bg-background/85 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-brand backdrop-blur">
            featured
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-grotesk text-lg font-bold tracking-tight text-foreground">
            <Link to={`/projects/${project.id}`} className="transition-colors hover:text-brand">
              {project.title}
            </Link>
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
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {project.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 5).map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
        <Link
          to={`/projects/${project.id}`}
          className="mt-auto inline-flex items-center gap-1.5 pt-4 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
        >
          view details
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
