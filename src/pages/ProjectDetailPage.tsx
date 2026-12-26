import { useMemo } from "react";
import { createPortal } from "react-dom";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, Images, Sparkles, Target, Wrench } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { useTheme } from "@/hooks/useTheme";
import { InlineText, Markdown, Prose, plainText } from "@/lib/markdown";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Tag } from "@/components/ui/Tag";
import { ProjectGallery } from "@/components/project/ProjectGallery";
import {
  PROJECT_THEME_PRESETS,
  ProjectBackground,
  projectThemeStyle,
  resolveProjectLook,
} from "@/components/project/ProjectBackground";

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
  const projectIndex = content.projects.findIndex((p) => p.id === slug);
  const reduce = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  // Previous / next project in the catalog order (wraps around the ends).
  const { prevProject, nextProject } = useMemo(() => {
    const list = content.projects;
    const i = project ? list.findIndex((p) => p.id === project.id) : -1;
    if (i === -1 || list.length < 2) return { prevProject: null, nextProject: null };
    return {
      prevProject: list[(i - 1 + list.length) % list.length],
      nextProject: list[(i + 1) % list.length],
    };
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
      </>
    );
  }

  const shots = project.screenshots ?? [];
  const hasDetail = Boolean(
    project.problem || project.solution || project.architecture || project.features?.length || project.futureImprovements?.length,
  );

  // Each project gets its own signature animation + accent theme, both
  // auto-assigned by position and overridable from /admin.
  const look = resolveProjectLook(projectIndex, project.animation, project.theme);
  const themeLabel = PROJECT_THEME_PRESETS[look.theme].label;

  return (
    <>
      <Seo
        title={`${project.title} | Yash Baviskar`}
        description={plainText(project.description)}
        path={`/projects/${project.id}`}
      />

      <div style={projectThemeStyle(look.theme, isDark)} className="relative">
        <ProjectBackground animation={look.animation} />
        {/* Accent tint so the theme reads on the page edges without hurting contrast. */}
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--brand) / 0.07), transparent 32%, transparent 68%, hsl(var(--brand) / 0.07))",
          }}
        />

        <div className="relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-16 md:pt-20">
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
              <span className="mono-label rounded-full border border-border bg-card/60 px-2 py-0.5 text-muted-foreground">
                {themeLabel} theme · {look.animation}
              </span>
            </div>
            <h1 className="mt-3 font-grotesk text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
              {project.title}
            </h1>
            <Prose
              source={project.description}
              className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground"
            />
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

          {project.imageSrc ? (
            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="surface mt-8 overflow-hidden"
            >
              <img
                src={project.imageSrc}
                alt={`${project.title} preview`}
                className="aspect-[16/9] w-full object-cover object-top"
              />
            </motion.div>
          ) : null}

          <div className="mt-10 space-y-8">
            <Section icon={Target} title="Overview">
              <Prose
                source={project.longDescription}
                className="text-base leading-relaxed text-muted-foreground"
              />
            </Section>

            {project.problem ? (
              <Section icon={Target} title="The problem">
                <Prose
                  source={project.problem}
                  className="text-base leading-relaxed text-muted-foreground"
                />
              </Section>
            ) : null}

            {project.solution ? (
              <Section icon={Sparkles} title="The solution">
                <Prose
                  source={project.solution}
                  className="text-base leading-relaxed text-muted-foreground"
                />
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
                      <span><InlineText text={f} /></span>
                    </li>
                  ))}
                </ul>
              </Section>
            ) : null}

            {shots.length > 0 ? (
              <Section icon={Images} title="Gallery">
                <ProjectGallery shots={shots} projectTitle={project.title} />
              </Section>
            ) : null}

            {project.futureImprovements?.length ? (
              <Section icon={Sparkles} title="Future improvements">
                <ul className="space-y-2.5">
                  {project.futureImprovements.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                      <span><InlineText text={f} /></span>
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

          {/* Floating prev/next so the reader can jump between projects from
              anywhere without scrolling to the foot of the page. Portalled to
              <body> because the animated page ancestor would otherwise trap
              `position: fixed`. Back-to-top lives bottom-left, so the compact
              mobile pair sits bottom-right. */}
          {prevProject && nextProject && typeof document !== "undefined"
            ? createPortal(
                <nav aria-label="Project navigation" className="pointer-events-none fixed inset-0 z-40">
                  <Link
                    to={`/projects/${prevProject.id}`}
                    aria-label={`Previous project: ${prevProject.title}`}
                    className="group pointer-events-auto absolute left-4 top-1/2 hidden -translate-y-1/2 items-center md:flex"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/80 text-foreground shadow-[0_10px_30px_-12px_hsl(var(--foreground)/0.4)] backdrop-blur transition-colors group-hover:border-brand group-hover:text-brand">
                      <ArrowLeft className="h-5 w-5" />
                    </span>
                    <span className="pointer-events-none ml-2 max-w-0 overflow-hidden whitespace-nowrap rounded-full border border-transparent bg-card/90 py-2 text-sm font-semibold text-foreground opacity-0 backdrop-blur transition-all duration-300 group-hover:max-w-[14rem] group-hover:border-border group-hover:px-4 group-hover:opacity-100">
                      {prevProject.title}
                    </span>
                  </Link>

                  <Link
                    to={`/projects/${nextProject.id}`}
                    aria-label={`Next project: ${nextProject.title}`}
                    className="group pointer-events-auto absolute right-4 top-1/2 hidden -translate-y-1/2 flex-row-reverse items-center md:flex"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/80 text-foreground shadow-[0_10px_30px_-12px_hsl(var(--foreground)/0.4)] backdrop-blur transition-colors group-hover:border-brand group-hover:text-brand">
                      <ArrowRight className="h-5 w-5" />
                    </span>
                    <span className="pointer-events-none mr-2 max-w-0 overflow-hidden whitespace-nowrap rounded-full border border-transparent bg-card/90 py-2 text-sm font-semibold text-foreground opacity-0 backdrop-blur transition-all duration-300 group-hover:max-w-[14rem] group-hover:border-border group-hover:px-4 group-hover:opacity-100">
                      {nextProject.title}
                    </span>
                  </Link>

                  <div className="pointer-events-auto absolute bottom-5 right-4 flex gap-2 md:hidden">
                    <Link
                      to={`/projects/${prevProject.id}`}
                      aria-label={`Previous project: ${prevProject.title}`}
                      title={prevProject.title}
                      className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/85 text-foreground shadow-[0_10px_30px_-12px_hsl(var(--foreground)/0.4)] backdrop-blur transition-colors active:border-brand active:text-brand"
                    >
                      <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <Link
                      to={`/projects/${nextProject.id}`}
                      aria-label={`Next project: ${nextProject.title}`}
                      title={nextProject.title}
                      className="bg-brand flex h-11 w-11 items-center justify-center rounded-full shadow-[0_10px_30px_-12px_hsl(var(--brand)/0.6)] transition-opacity active:opacity-90"
                    >
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </div>
                </nav>,
                document.body,
              )
            : null}

          <div className="mt-12">
            <Link
              to="/projects"
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
            >
              ← all projects
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
