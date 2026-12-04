import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Github, Sparkles, Target, Wrench } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { Markdown } from "@/lib/markdown";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Tag } from "@/components/ui/Tag";
import { Footer } from "@/components/layout/Footer";

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Target;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border pt-8">
      <h2 className="flex items-center gap-2 font-grotesk text-xl font-bold tracking-tight text-foreground md:text-2xl">
        <Icon className="h-5 w-5 text-brand" />
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { content } = useContent();
  const project = content.projects.find((p) => p.id === slug);
  const reduce = useReducedMotion();

  const related = useMemo(() => {
    if (!project) return [];
    const others = content.projects.filter((p) => p.id !== project.id);
    const sameCat = others.filter((p) => p.category && p.category === project.category);
    const merged = [...sameCat, ...others.filter((p) => !sameCat.includes(p))];
    return merged.slice(0, 3);
  }, [content.projects, project]);

  if (!project) {
    return (
      <>
        <Seo title="Project not found | Yash Baviskar" path="/projects" />
        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
          <p className="mono-label text-brand">404 · project</p>
          <h1 className="mt-3 font-grotesk text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Project not found
          </h1>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            This project doesn't exist or has been renamed.
          </p>
          <Link
            to="/projects"
            className="group mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            all projects
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const gallery = [project.imageSrc, ...(project.screenshots ?? [])].filter(Boolean);
  const hasDetail = Boolean(
    project.problem || project.solution || project.architecture || project.features?.length || project.futureImprovements?.length,
  );

  return (
    <>
      <Seo
        title={`${project.title} | Yash Baviskar`}
        description={project.description}
        path={`/projects/${project.id}`}
      />

      <div className="relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-28">
        <Breadcrumbs
          items={[{ label: "home", href: "/" }, { label: "projects", href: "/projects" }, { label: project.title }]}
        />

        <motion.header
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-6"
        >
          <div className="flex flex-wrap items-center gap-3">
            {project.category ? <span className="mono-label text-brand">{project.category}</span> : null}
            {project.year ? (
              <span className="font-mono text-xs text-muted-foreground">· {project.year}</span>
            ) : null}
            {project.featured ? (
              <span className="mono-label rounded-full border border-brand/40 bg-brand/10 px-2 py-0.5 text-brand">
                featured
              </span>
            ) : null}
          </div>
          <h1 className="mt-3 font-grotesk text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {project.description}
          </p>
          {project.role ? (
            <p className="mt-2 font-mono text-xs text-muted-foreground">role · {project.role}</p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
              >
                live demo <ArrowUpRight className="h-4 w-4" />
              </a>
            ) : null}
            {project.github ? (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
              >
                <Github className="h-4 w-4" /> source
              </a>
            ) : null}
          </div>
        </motion.header>

        {gallery[0] ? (
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="surface mt-8 overflow-hidden"
          >
            <img src={gallery[0]} alt={`${project.title} preview`} className="aspect-[16/9] w-full object-cover" />
          </motion.div>
        ) : null}

        <div className="mt-10 space-y-8">
          <Section icon={Target} title="Overview">
            <p className="text-base leading-relaxed text-muted-foreground">{project.longDescription}</p>
          </Section>

          {project.problem ? (
            <Section icon={Target} title="The problem">
              <p className="text-base leading-relaxed text-muted-foreground">{project.problem}</p>
            </Section>
          ) : null}

          {project.solution ? (
            <Section icon={Sparkles} title="The solution">
              <p className="text-base leading-relaxed text-muted-foreground">{project.solution}</p>
            </Section>
          ) : null}

          {project.architecture ? (
            <Section icon={Wrench} title="Architecture">
              <Markdown source={project.architecture} />
            </Section>
          ) : null}

          <Section icon={Wrench} title="Technologies">
            <div className="flex flex-wrap gap-2">
              {[...project.tags, ...(project.detailTags ?? [])].map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </Section>

          {project.features?.length ? (
            <Section icon={Sparkles} title="Key features">
              <ul className="grid gap-2.5 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {gallery.length > 1 ? (
            <Section icon={Target} title="Gallery">
              <div className="grid gap-4 sm:grid-cols-2">
                {gallery.slice(1).map((src, i) => (
                  <div key={`${src}-${i}`} className="surface overflow-hidden">
                    <img
                      src={src}
                      alt={`${project.title} screenshot ${i + 1}`}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </Section>
          ) : null}

          {project.futureImprovements?.length ? (
            <Section icon={Sparkles} title="Future improvements">
              <ul className="space-y-2.5">
                {project.futureImprovements.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
                    <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          {!hasDetail ? (
            <p className="border-t border-border pt-8 font-mono text-xs text-muted-foreground">
              {project.github ? (
                <>
                  Detailed write-ups for this project live in the{" "}
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand underline decoration-brand/40 underline-offset-2"
                  >
                    repository README
                  </a>
                  .
                </>
              ) : (
                "More about this project is coming soon."
              )}
            </p>
          ) : null}
        </div>

        {related.length > 0 ? (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-grotesk text-2xl font-bold tracking-tight text-foreground">Related projects</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12">
          <Link
            to="/projects"
            className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
          >
            ← all projects
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
