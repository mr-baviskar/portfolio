import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { Seo } from "@/components/Seo";
import { projects } from "@/data/projects";
import { Tag } from "@/components/ui/Tag";
import { ProjectCard } from "@/components/ui/ProjectCard";

export function ProjectsPage() {
  const [activeId, setActiveId] = useState(projects[0]?.id ?? "");
  const active = projects.find((p) => p.id === activeId) ?? projects[0];

  return (
    <>
      <Seo
        title="Projects | Yash Baviskar"
        description="Cloud & DevOps projects by Yash Baviskar — AWS, Terraform, Docker, Kubernetes and CI/CD."
        path="/projects"
      />

      <div className="relative z-10 flex min-h-screen flex-col overflow-x-hidden pt-20 md:h-screen md:overflow-hidden">
        {/* Desktop split view */}
        <div className="mx-auto hidden w-full max-w-7xl flex-1 gap-6 px-6 pb-6 pt-4 md:flex md:flex-row md:overflow-hidden">
          <div className="flex w-[50%] min-w-0 flex-col self-start pt-4">
            <div className="mb-6">
              <p className="mt-2 origin-left -rotate-1 font-handwriting text-xl text-muted-foreground/70">
                hover to peek
              </p>
              <h1 className="text-5xl font-black leading-none tracking-tight text-foreground">My Projects</h1>
            </div>
            <div className="no-scrollbar space-y-1 overflow-y-auto">
              {projects.map((p) => (
                <button
                  key={p.id}
                  onMouseEnter={() => setActiveId(p.id)}
                  onFocus={() => setActiveId(p.id)}
                  onClick={() => setActiveId(p.id)}
                  className={
                    "group flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors " +
                    (p.id === activeId
                      ? "border-border bg-muted"
                      : "border-transparent hover:bg-muted/60")
                  }
                >
                  <span>
                    <span className="block font-grotesk text-lg font-semibold text-foreground">{p.title}</span>
                    <span className="block text-sm text-muted-foreground">{p.description}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>

          {active ? (
            <motion.div
              key={active.id}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="flex w-[50%] min-w-0 flex-col"
            >
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <img src={active.imageSrc} alt={`${active.title} preview`} className="aspect-[16/10] w-full object-cover" />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-grotesk text-2xl font-bold tracking-tight">{active.title}</h2>
                    <div className="flex gap-3">
                      {active.github ? (
                        <a href={active.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="text-muted-foreground hover:text-foreground">
                          <Github className="h-5 w-5" />
                        </a>
                      ) : null}
                      {active.live ? (
                        <a href={active.live} target="_blank" rel="noopener noreferrer" aria-label="Live demo" className="text-muted-foreground hover:text-foreground">
                          <ArrowUpRight className="h-5 w-5" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{active.longDescription}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {active.tags.map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Mobile list */}
        <div className="flex flex-col gap-5 px-6 pb-10 md:hidden">
          <div className="pt-2">
            <p className="origin-left -rotate-1 font-handwriting text-xl text-muted-foreground/70">my work</p>
            <h1 className="text-4xl font-black leading-none tracking-tight text-foreground">My Projects</h1>
          </div>
          <div className="flex flex-col items-center gap-5">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} className="w-full sm:w-full" />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
