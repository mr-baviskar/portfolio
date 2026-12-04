import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { Footer } from "@/components/layout/Footer";

const SORTS = [
  { value: "featured", label: "Featured first" },
  { value: "az", label: "Name A–Z" },
  { value: "za", label: "Name Z–A" },
] as const;

type Sort = (typeof SORTS)[number]["value"];

export function ProjectsPage() {
  const { content, loading } = useContent();
  const projects = content.projects;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<Sort>("featured");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(projects.map((p) => p.category?.trim()).filter(Boolean) as string[]))],
    [projects],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.join(" ").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
    const sorted = [...list];
    if (sort === "az") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === "za") sorted.sort((a, b) => b.title.localeCompare(a.title));
    else sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return sorted;
  }, [projects, query, category, sort]);

  const isBrowsing = category === "All" && query.trim() === "" && sort === "featured";
  const featured = isBrowsing ? filtered.filter((p) => p.featured) : [];
  const rest = isBrowsing ? filtered.filter((p) => !p.featured) : filtered;

  return (
    <>
      <Seo
        title="Projects | Yash Baviskar"
        description="Cloud & DevOps projects by Yash Baviskar — AWS, Terraform, Docker, Kubernetes and CI/CD."
        path="/projects"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-28">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "projects" }]} />

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-label text-brand">selected work</p>
            <h1 className="mt-2 font-grotesk text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Projects
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Hands-on builds across cloud infrastructure, automation, containers and observability.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative min-w-0 flex-1 sm:w-60">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="search projects…"
                aria-label="Search projects"
                className="w-full rounded-full border border-border bg-card py-2.5 pl-11 pr-5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand"
              />
            </div>
            <select
              aria-label="Sort projects"
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-full border border-border bg-card px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-foreground outline-none transition-colors focus:border-brand"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && projects.length === 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <p className="mt-12 font-mono text-sm text-muted-foreground">no projects yet.</p>
        ) : (
          <>
            {categories.length > 2 ? (
              <div className="mt-8 flex flex-wrap items-center gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    aria-pressed={category === c}
                    className={
                      "rounded-full border px-3.5 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors " +
                      (category === c
                        ? "border-brand bg-brand/10 text-brand"
                        : "border-border text-muted-foreground hover:border-brand/40 hover:text-foreground")
                    }
                  >
                    {c}
                  </button>
                ))}
              </div>
            ) : null}

            {featured.length > 0 ? (
              <section className="mt-10">
                <h2 className="mono-label text-muted-foreground">featured</h2>
                <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {featured.map((p) => (
                    <ProjectCard key={p.id} project={p} />
                  ))}
                </div>
              </section>
            ) : null}

            {rest.length > 0 ? (
              <section className={featured.length > 0 ? "mt-12" : "mt-10"}>
                {featured.length > 0 ? <h2 className="mono-label text-muted-foreground">more work</h2> : null}
                <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 ${featured.length > 0 ? "mt-4" : ""}`}>
                  {rest.map((p) => (
                    <ProjectCard key={p.id} project={p} />
                  ))}
                </div>
              </section>
            ) : null}

            {filtered.length === 0 ? (
              <p className="mt-12 font-mono text-sm text-muted-foreground">
                no projects match “{query}”.
              </p>
            ) : null}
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
