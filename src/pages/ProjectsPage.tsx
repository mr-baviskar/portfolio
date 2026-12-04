import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Github } from "lucide-react";
import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { Tag } from "@/components/ui/Tag";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Footer } from "@/components/layout/Footer";

export function ProjectsPage() {
  const { content } = useContent();
  const projects = content.projects;
  const [activeId, setActiveId] = useState(projects[0]?.id ?? "");
  const [query, setQuery] = useState("");

  // Keep the selection valid when the list changes (e.g. after an admin edit).
  useEffect(() => {
    if (!projects.some((p) => p.id === activeId)) setActiveId(projects[0]?.id ?? "");
  }, [projects, activeId]);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tags.join(" ").toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      )
    : projects;

  const active = filtered.find((p) => p.id === activeId) ?? filtered[0];

  return (
    <>
      <Seo
        title="Projects | Yash Baviskar"
        description="Cloud & DevOps projects by Yash Baviskar — AWS, Terraform, Docker, Kubernetes and CI/CD."
        path="/projects"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-label text-brand">selected work</p>
            <h1 className="mt-2 font-grotesk text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Projects
            </h1>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="filter by name or tag…"
            aria-label="Filter projects"
            className="w-full max-w-xs rounded-full border border-border bg-card px-5 py-2.5 font-mono text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="mt-12 font-mono text-sm text-muted-foreground">no projects match “{query}”.</p>
        ) : (
          <>
            {/* Desktop split view */}
            <div className="mt-10 hidden gap-6 md:flex">
              <div className="flex w-[42%] min-w-0 flex-col gap-1">
                {filtered.map((p) => (
                  <button
                    key={p.id}
                    onMouseEnter={() => setActiveId(p.id)}
                    onFocus={() => setActiveId(p.id)}
                    onClick={() => setActiveId(p.id)}
                    className={
                      "group flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors " +
                      (p.id === active?.id
                        ? "border-brand bg-card"
                        : "border-transparent hover:bg-muted/60")
                    }
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-grotesk text-base font-semibold text-foreground">
                        {p.title}
                      </span>
                      <span className="mono-label text-muted-foreground">{p.tags[0] ?? "project"}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>

              {active ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="w-[58%] min-w-0"
                  >
                    <div className="surface overflow-hidden">
                      {active.imageSrc ? (
                        <img
                          src={active.imageSrc}
                          alt={`${active.title} preview`}
                          className="aspect-[16/9] w-full object-cover"
                        />
                      ) : (
                        <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-muted to-secondary">
                          <span className="font-grotesk text-3xl font-bold text-muted-foreground/50">
                            {active.title.slice(0, 2).toUpperCase() || "PR"}
                          </span>
                        </div>
                      )}
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="font-grotesk text-2xl font-bold tracking-tight text-foreground">
                            {active.title}
                          </h2>
                          <div className="flex gap-3 pt-1">
                            {active.github ? (
                              <a
                                href={active.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="GitHub repository"
                                className="text-muted-foreground transition-colors hover:text-brand"
                              >
                                <Github className="h-5 w-5" />
                              </a>
                            ) : null}
                            {active.live ? (
                              <a
                                href={active.live}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Live demo"
                                className="text-muted-foreground transition-colors hover:text-brand"
                              >
                                <ArrowUpRight className="h-5 w-5" />
                              </a>
                            ) : null}
                          </div>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                          {active.longDescription}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {[...active.tags, ...(active.detailTags ?? [])].map((t) => (
                            <Tag key={t}>{t}</Tag>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : null}
            </div>

            {/* Mobile cards */}
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 md:hidden">
              {filtered.map((p) => (
                <ProjectCard key={p.id} project={p} className="w-full sm:w-full" />
              ))}
            </div>
          </>
        )}

        <div className="mt-16">
          <Link
            to="/"
            className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
          >
            ← back home
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
