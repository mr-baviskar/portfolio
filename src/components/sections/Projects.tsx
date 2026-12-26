import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, FolderOpen } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { useTheme } from "@/hooks/useTheme";
import { ScrollTilt3D } from "@/components/ui/ScrollTilt3D";
import { TiltCard } from "@/components/ui/tilt-card";
import { DotGridSpotlight } from "@/components/ui/dot-grid-spotlight";
import { cn } from "@/lib/utils";

/**
 * Projects — a folder-marked heading with a "View all" link, then a stack of
 * project covers over a faint dot grid.
 *
 * On desktop the covers sit two-to-a-row with the right cover overlapping the
 * left one and dropped slightly down (as in the reference), so the pairs read
 * as hand-placed stacks; the rows are spaced apart and the whole block grows
 * with the project count. On mobile the covers simply stack in a single column.
 * A subtle 3D scroll tilt animates each cover into place.
 */

function Cover({ imageSrc, title }: { imageSrc?: string; title: string }) {
  if (imageSrc) {
    return (
      <img
        src={imageSrc}
        alt={title}
        loading="lazy"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }
  return (
    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-background via-muted to-background">
      <span className="font-grotesk text-3xl font-bold text-foreground/60">
        {title.slice(0, 2).toUpperCase() || "PR"}
      </span>
    </span>
  );
}

function ProjectCover({ imageSrc, title }: { imageSrc?: string; title: string }) {
  return (
    <TiltCard max={6} scale={1}>
      <div className="emboss-raised overflow-hidden rounded-2xl border border-foreground/10 bg-card transition-all duration-300 hover:scale-[1.03]">
        <div className="aspect-[16/10] overflow-hidden">
          <Cover imageSrc={imageSrc} title={title} />
        </div>
      </div>
    </TiltCard>
  );
}

export function Projects() {
  const { content } = useContent();
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  // Show every project the owner has added; the background grows to match.
  const projects = content.projects;
  const rows = Math.max(1, Math.ceil(projects.length / 2));

  return (
    <section id="projects" className="relative scroll-mt-20 overflow-hidden py-20">
      <div className="relative z-10 mx-auto w-full max-w-5xl px-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-8 flex items-end justify-between md:mb-12">
            <h2 className="flex items-center gap-2 font-grotesk text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              <FolderOpen className="h-7 w-7" strokeWidth={1.8} aria-hidden />
              Projects
            </h2>
            <Link
              to="/projects"
              className="tap-target press inline-flex items-center gap-2 text-base text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="relative w-full">
        <DotGridSpotlight
          className="absolute inset-0 z-0"
          dotColor={isDark ? "#272727" : "#DCDCDC"}
          activeDotColor={isDark ? "rgba(255,255,255,0.23)" : "rgba(0,0,0,0.24)"}
          spacing={10}
          baseRadius={1}
          activeRadius={2}
          interactionRadius={140}
        />
        <div className="relative z-10 mx-auto w-full max-w-5xl px-6 pt-6">
          <motion.div
            initial={{ y: 12, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            {/* Mobile: stacked covers — each tilts up in 3D on scroll */}
            <div className="flex flex-col gap-6 lg:hidden">
              {projects.map((project) => (
                <ScrollTilt3D key={project.id} tilt={16}>
                  <Link
                    to={`/projects/${project.id}`}
                    className="group block"
                    aria-label={`View ${project.title} project`}
                  >
                    <ProjectCover imageSrc={project.imageSrc} title={project.title} />
                  </Link>
                </ScrollTilt3D>
              ))}
            </div>

            {/* Desktop: two covers per row, the right one overlapping the left
                and dropped slightly — like the reference — with the rows spaced
                apart so the pair reads as a hand-placed stack. */}
            <div className="hidden flex-col gap-6 lg:flex">
              {Array.from({ length: rows }).map((_, r) => {
                const pair = [projects[r * 2], projects[r * 2 + 1]];
                return (
                  <div key={r} className="flex items-start">
                    {pair.map((project, c) => {
                      if (!project) return null;
                      return (
                        <motion.div
                          key={project.id}
                          initial={{ opacity: 0, y: 40 }}
                          whileInView={{ opacity: 1, y: 0, rotate: c === 0 ? -1.5 : 1.5 }}
                          viewport={{ once: true, margin: "-80px" }}
                          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                          className={cn(
                            "shrink-0",
                            c === 0 ? "z-[2] w-[52%]" : "z-[3] ml-[-6%] mt-8 w-[54%]",
                          )}
                        >
                          <ScrollTilt3D tilt={22} swing={c === 0 ? 6 : -6}>
                            <Link
                              to={`/projects/${project.id}`}
                              className="group block"
                              aria-label={`View ${project.title} project`}
                            >
                              <ProjectCover imageSrc={project.imageSrc} title={project.title} />
                            </Link>
                          </ScrollTilt3D>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
