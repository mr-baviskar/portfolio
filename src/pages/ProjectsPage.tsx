import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";

/**
 * Hand-drawn "curly arrow" doodle shown next to the heading. Rendered as a
 * filled path (fillRule evenodd) on its own 256×256 viewBox at the same size
 * and slight rotation as the reference, so it looks identical.
 */
function HandArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      width={59}
      height={59}
      fill="currentColor"
      overflow="visible"
      className={className}
      aria-hidden
    >
      <g transform="rotate(5 128 128)">
        <path d="M172.8 146.3C172.1 146 172 145.9 171.5 145.3C171 144.7 170.1 143.3 169.6 142.6C169.2 141.8 169.2 141.8 169.1 140.9C168.9 140.1 168.6 138.6 168.7 137.5C168.8 136.4 169.2 135.2 169.5 134.5C169.8 133.7 170 133.6 170.3 133.2C170.7 132.8 170.8 132.6 171.4 132.1C172.1 131.6 173 130.9 174.2 130.2C175.5 129.6 177.4 128.7 179 128.2C180.5 127.7 179.1 127.4 183.5 127.1C188 126.8 201.3 126.6 205.5 126.4C209.6 126.2 207.7 126.1 208.6 125.8C209.5 125.5 210.3 124.8 210.8 124.5C211.3 124.1 211.3 124 211.5 123.4C211.7 122.9 212.1 124 212.1 120.9C212 117.8 211.4 107.7 211.1 104.7C210.7 101.6 210.9 103.4 210.1 102.4C209.3 101.4 207.2 99.7 206.2 98.8C205.3 97.8 205 97.3 204.6 96.5C204.2 95.6 203.9 94.6 203.8 93.6C203.7 92.5 203.8 91.3 204.1 90.3C204.3 89.2 204.9 87.9 205.3 87.2C205.6 86.5 205.6 86.5 206.2 86C206.8 85.5 207.9 84.6 208.9 84.2C209.9 83.9 211.4 83.8 212.3 83.8C213.1 83.8 213.2 83.8 214 84C214.8 84.3 216.2 84.8 217.1 85.4C218 86 218.7 86.6 219.6 87.7C220.4 88.9 221.5 90.7 222.3 92.4C223.1 94 223.6 95 224.6 97.4C225.5 99.8 226.8 104 228 106.8C229.2 109.6 231 112.6 231.9 114.4C232.7 116.2 232.6 116 233.1 117.6C233.6 119.2 234.2 121.7 234.6 124.2C235.1 126.6 235.7 130.3 235.9 132.5C236 134.7 235.8 136.2 235.5 137.5C235.2 138.9 234.8 139.7 234.3 140.6C233.7 141.5 232.7 142.5 232.1 143.1C231.5 143.6 231.1 143.7 230.6 144C230.2 144.2 229.9 144.4 229.1 144.6C228.2 144.8 227.6 145.1 225.6 145.2C223.6 145.3 220.5 145 217 145.2C213.5 145.4 209.2 146.3 204.6 146.6C200.1 146.8 194.2 146.4 189.9 146.5C185.6 146.7 181.2 147.5 178.8 147.6C176.5 147.8 176.7 147.6 175.7 147.4C174.6 147.2 173.4 146.7 172.8 146.3ZM86 116C86 116 83.3 113.9 82.2 113.2C81.2 112.6 80.4 112.2 79.5 111.8C78.5 111.4 77.7 111.2 76.4 110.9C75 110.6 73 110.2 71.2 110.1C69.4 109.9 67.3 109.8 65.8 109.9C64.3 109.9 63.4 110 62.3 110.3C61.2 110.5 60.1 110.9 59 111.3C58 111.8 58 111.8 56 113C54 114.2 49 117.1 47 118.6C45.1 120 44.8 120.6 44.1 121.4C43.5 122.3 43.7 121.9 43.1 123.8C42.5 125.7 41.2 130.7 40.7 132.8C40.1 134.9 40.2 134.5 40 136.3C39.8 138 39.8 141.5 39.6 143.1C39.4 144.7 39.1 145.2 38.8 145.8C38.6 146.4 38.4 146.5 38.1 146.8C37.8 147.1 37.7 147.3 37 147.7C36.4 148 35.5 148.5 34.1 148.9C32.7 149.2 30.1 149.6 28.6 149.7C27.1 149.8 26.1 149.7 25 149.4C23.9 149.1 22.8 148.6 22 147.9C21.2 147.2 20.5 146 20.1 145.2C19.7 144.5 19.7 144.5 19.6 143.6C19.4 142.8 19 141.9 19 140.1C19 138.3 19.1 135.8 19.5 133C19.9 130.1 20.9 125.4 21.4 123C22 120.7 22.1 120.4 22.8 118.6C23.6 116.9 24.8 114.3 25.8 112.5C26.9 110.7 28.1 109.1 29.1 107.9C30 106.7 29.2 107.2 31.7 105.3C34.2 103.4 40.9 98.5 44.2 96.5C47.5 94.4 48.6 94.2 51.5 93.1C54.4 92 59.3 90.6 61.6 90C63.8 89.4 63.6 89.6 65 89.5C66.4 89.3 66.9 89.1 70.1 89.3C73.3 89.5 81.3 90.4 84.2 90.8C87.1 91.2 86.5 91.3 87.7 91.7C88.8 92 89 91.9 91 93C93.1 94.1 97.9 97.4 99.9 98.4C101.9 99.4 102.1 99.1 102.8 99.2C103.5 99.4 103.3 99.5 104.4 99.2C105.4 99 106.6 99.1 109.3 97.6C112.1 96.1 118.5 91.6 120.9 90.2C123.3 88.8 121.8 89.7 123.7 89C125.6 88.4 130.3 86.9 132.5 86.4C134.7 85.8 134.8 85.8 137 85.8C139.2 85.8 142.4 86.3 145.4 86.3C148.5 86.4 152.9 86 155.3 86C157.8 86 157.5 86 160.1 86.4C162.8 86.9 168.7 88.1 171.3 88.7C173.9 89.3 174.6 89.5 175.9 90C177.1 90.4 176.9 90.3 178.9 91.4C180.8 92.6 184.7 95.1 187.6 96.8C190.5 98.4 194.5 100.3 196.4 101.3C198.3 102.4 198.3 102.5 199 103.2C199.8 103.9 200.4 104.7 201 105.5C201.5 106.4 201.9 107 202.2 108.3C202.5 109.6 202.9 111.9 203 113.3C203.1 114.7 203 115.7 202.8 116.9C202.6 118.1 202.2 119.3 201.6 120.2C201.1 121.2 200.3 122.1 199.4 122.8C198.5 123.4 197.2 123.7 196.4 123.9C195.7 124 195.6 124 194.9 123.8C194.1 123.6 193.5 123.7 191.9 122.7C190.3 121.7 187.1 118.9 185.2 117.7C183.3 116.4 183.4 116.5 180.5 115.3C177.7 114.2 173.1 112.2 168.4 110.6C163.6 108.9 155.6 106.3 152.1 105.4C148.6 104.5 149.7 105.1 147.3 105.3C144.9 105.5 141.2 105.8 137.6 106.6C134 107.3 128.6 108.9 125.9 109.7C123.1 110.6 122.3 110.9 121.1 111.5C119.9 112.1 119.2 112.9 118.6 113.4C118.1 113.9 118.1 113.9 117.8 114.5C117.5 115.2 117.1 116.3 117 117.3C116.9 118.3 116.9 118.5 117.2 120.4C117.5 122.4 118.6 126.6 119 128.8C119.3 131.1 119.4 131 119.2 133.8C119 136.7 118.3 143.3 118 146.1C117.6 149 117.3 149.5 116.9 150.8C116.6 152.1 116.2 152.9 115.8 153.8C115.3 154.8 115 155.5 114.2 156.6C113.5 157.7 112.3 159.2 111.2 160.5C110.1 161.8 108.8 163 107.5 164.2C106.2 165.5 104.6 166.9 103.3 167.8C102.1 168.8 101.3 169.3 100.2 169.9C99.2 170.5 98.3 171 96.9 171.5C95.4 171.9 93 172.3 91.5 172.5C90 172.6 89 172.4 87.9 172.3C86.7 172.2 85.6 171.9 84.5 171.6C83.5 171.3 82.4 170.9 81.5 170.4C80.5 169.9 79.6 169.3 78.7 168.5C77.9 167.8 77.2 167.2 76.3 165.9C75.3 164.6 73.8 162.3 73.1 160.9C72.3 159.5 71.9 158.5 71.5 157.4C71.1 156.2 70.9 155.1 70.8 154C70.7 152.9 70.3 153.8 70.9 150.9C71.6 148 73.4 139.8 74.4 136.6C75.4 133.4 75.3 134.2 76.8 131.7C78.4 129.2 82.4 124.5 83.9 121.8C85.4 119.2 86 116 86 116ZM95 147C95 147 95.7 146.4 96.2 145.6C96.7 144.7 97.6 143 97.9 142C98.2 141 98 140 98 139.5C98 138.9 97.8 138.9 97.7 138.7C97.5 138.4 97 138 97 138C97 138 96.3 138 96.1 138.1C95.8 138.2 96 137.6 95.3 138.6C94.6 139.6 92.6 143 92 144C91.5 145.1 92 144.7 92.1 144.9C92.2 145.2 92.1 145.3 92.6 145.7C93.1 146 95 147 95 147Z" fillRule="evenodd" />
      </g>
    </svg>
  );
}

/**
 * Projects — a viewport-filling "hover to peek" page (thanos.dev style): the
 * heading and a single preview cover on the left, and a numbered list on the
 * right that scrolls inside its own column (with a top/bottom fade) so the page
 * itself never scrolls. The preview swaps to whichever row is hovered — the
 * crossfade, stagger and hover-swap animations are unchanged. Below md the
 * split collapses and each row carries its own cover.
 */
export function ProjectsPage() {
  const { content } = useContent();
  const projects = content.projects;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  // Categories come from the owner's own data — no hard-coded taxonomy.
  const categories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category).filter(Boolean))) as string[],
    [projects],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesCategory = category === "all" || p.category === category;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q) ||
        (p.tags ?? []).some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [projects, category, query]);

  // Nothing hovered → the named default cover shows (the reference's "hover to
  // peek" behaviour); hovering a row swaps in that project's shot.
  const active = hoveredId ? filtered.find((p) => p.id === hoveredId) : null;
  const ownerName = content.profile.name;

  return (
    <>
      <Seo
        title="Projects | Yash Baviskar"
        description="Cloud & DevOps projects by Yash Baviskar — AWS, Terraform, Docker, Kubernetes and CI/CD."
        path="/projects"
      />

      <div className="relative z-10 flex flex-col pt-14 md:h-screen md:overflow-hidden md:pt-20">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-6 pb-10 md:flex-row md:gap-12 md:overflow-hidden">
          {/* LEFT — preview (desktop only) */}
          <div className="hidden md:flex md:w-[50%] md:flex-col">
            <div className="shrink-0">
              <p className="sketch-note origin-left -rotate-1 text-xl">hover to peek</p>
              <h1 className="flex items-center gap-2 font-grotesk text-5xl font-black leading-none text-foreground">
                My Projects
                <HandArrow className="inline-block shrink-0 align-middle text-foreground" />
              </h1>
            </div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-8"
            >
              {/* 16:10 matches the cover art exactly, so it never crops */}
              <div className="emboss-raised sketch-frame relative aspect-[16/10] w-full overflow-hidden bg-secondary">
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={active ? active.id : "__default"}
                    className="absolute inset-0"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: "easeInOut" }}
                  >
                    {active ? (
                      <>
                        <img
                          src={active.imageSrc}
                          alt={active.title}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5">
                          <p className="text-lg font-semibold leading-tight text-white">
                            {active.title}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="flex h-full w-full items-center justify-center px-10">
                        <span className="font-serif-display text-center text-[clamp(2.25rem,6vw,4.75rem)] leading-[1.05] text-foreground">
                          {ownerName}
                          <br />
                          Projects
                        </span>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          {/* RIGHT — list; scrolls inside its own column on desktop */}
          <div className="flex flex-1 flex-col md:min-h-0">
            {/* Mobile header */}
            <div className="mb-6 md:hidden">
              <p className="sketch-note origin-left -rotate-1 text-xl">hover to peek</p>
              <h1 className="flex items-center gap-2 font-grotesk text-4xl font-black leading-none text-foreground">
                My Projects
                <HandArrow className="inline-block shrink-0 align-middle text-foreground" />
              </h1>
            </div>

            {/* Filter bar — search + category chips, both derived from data */}
            <div className="mb-5 flex flex-col gap-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects…"
                  aria-label="Search projects"
                  className="emboss-inset w-full rounded-xl border border-border/70 bg-secondary/50 py-2.5 pl-9 pr-3 text-sm font-medium text-foreground outline-none transition-shadow placeholder:text-muted-foreground/70 focus:ring-1 focus:ring-ring"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {["all", ...categories].map((c) => {
                  const isOn = category === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      aria-pressed={isOn}
                      className={cn(
                        "press rounded-full border px-3 py-1 font-mono text-[0.65rem] uppercase tracking-wider transition-colors",
                        isOn
                          ? "border-brand bg-brand text-brand-foreground"
                          : "border-foreground/15 text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                      )}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="fade-mask-y overflow-x-hidden md:min-h-0 md:flex-1 md:overflow-y-auto md:pr-2">
              {filtered.length === 0 ? (
                <p className="mono-label py-12 text-muted-foreground">
                  {projects.length === 0 ? "no projects yet." : "no projects match your filters."}
                </p>
              ) : (
                <div className="border-t border-dashed border-foreground/25">
                  {filtered.map((project, i) => (
                    <motion.div
                      key={project.id}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.45, delay: i * 0.05 }}
                      className="group border-b border-dashed border-foreground/25"
                      onMouseEnter={() => setHoveredId(project.id)}
                      onMouseLeave={() => setHoveredId(null)}
                    >
                      <Link
                        to={`/projects/${project.id}`}
                        className="flex min-w-0 items-center justify-between gap-4 py-5"
                      >
                        <div className="flex min-w-0 flex-1 items-baseline gap-4">
                          <span className="w-5 shrink-0 font-mono text-xs text-muted-foreground/40 transition-colors group-hover:text-brand">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <p className="min-w-0 flex-1 whitespace-normal text-xl font-bold leading-tight text-foreground transition-transform duration-200 group-hover:translate-x-1.5 md:text-2xl">
                            {project.title}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <div className="hidden gap-2 sm:flex">
                            {(project.detailTags ?? project.tags.slice(0, 2)).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-foreground/10 px-2 py-0.5 text-xs text-muted-foreground"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground transition-all duration-200 group-hover:translate-x-1 group-hover:text-brand" />
                        </div>
                      </Link>

                      {/* Mobile cover */}
                      <div className="pb-4 md:hidden">
                        <Link to={`/projects/${project.id}`}>
                          <div className="emboss-raised relative aspect-[16/10] overflow-hidden rounded-xl border border-dashed border-foreground/30 bg-secondary">
                            {project.imageSrc ? (
                              <img
                                src={project.imageSrc}
                                alt={project.title}
                                loading="eager"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="mono-label flex h-full w-full items-center justify-center text-muted-foreground">
                                {project.title}
                              </span>
                            )}
                          </div>
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
