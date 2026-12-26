import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { postCategories, sortedByDate, formatDate, readingMinutes } from "@/lib/blog";
import { InlineText } from "@/lib/markdown";
import { PostCard } from "@/components/ui/PostCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { Tag } from "@/components/ui/Tag";
import { SocialRow } from "@/components/ui/SocialRow";

export function BlogsPage() {
  const { content, loading } = useContent();
  const posts = useMemo(() => sortedByDate(content.posts), [content.posts]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => ["All", ...postCategories(posts)], [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        (p.tags ?? []).join(" ").toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [posts, query, category]);

  const isBrowsing = category === "All" && query.trim() === "";
  const featured = isBrowsing ? (filtered.find((p) => p.featured) ?? filtered[0]) : undefined;
  const rest = featured ? filtered.filter((p) => p.id !== featured.id) : filtered;

  return (
    <>
      <Seo
        title="Blog | Yash Baviskar"
        description="Notes and write-ups on cloud, DevOps and infrastructure by Yash Baviskar."
        path="/blogs"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-20">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "blog" }]} />

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mono-label text-brand">the notebook</p>
            <h1 className="mt-2 font-grotesk text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Writing
            </h1>
          </div>
          {posts.length > 0 ? (
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="search articles…"
                aria-label="Search articles"
                className="w-full rounded-full border border-border bg-card py-2.5 pl-11 pr-5 text-[16px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-brand"
              />
            </div>
          ) : null}
        </div>

        {loading && posts.length === 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="surface mt-10 p-8">
            <p className="font-grotesk text-lg font-bold text-foreground">No posts yet.</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              I'm documenting my cloud &amp; DevOps journey here soon. In the meantime, you can find my
              work and experiments on GitHub.
            </p>
            <div className="mt-6">
              <SocialRow />
            </div>
          </div>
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

            {featured ? (
              <Link
                to={`/blogs/${featured.id}`}
                className="group surface card-hover mt-8 grid gap-0 overflow-hidden md:grid-cols-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-secondary md:aspect-auto md:h-full md:border-b-0 md:border-r">
                  {featured.cover ? (
                    <img
                      src={featured.cover}
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-secondary">
                      <span className="font-grotesk text-4xl font-bold text-muted-foreground/40">
                        {featured.title.slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-col justify-center p-6 md:p-8">
                  <span className="mono-label text-brand">featured</span>
                  <div className="mt-3 flex items-center gap-3 font-mono text-xs text-muted-foreground">
                    <time dateTime={featured.date}>{formatDate(featured.date)}</time>
                    <span>· {readingMinutes(featured)} min read</span>
                  </div>
                  <h2 className="mt-3 font-grotesk text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-brand md:text-3xl">
                    {featured.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    <InlineText text={featured.excerpt} />
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(featured.tags ?? []).map((t) => (
                      <Tag key={t}>{t}</Tag>
                    ))}
                  </div>
                </div>
              </Link>
            ) : null}

            {rest.length > 0 ? (
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            ) : null}

            {filtered.length === 0 ? (
              <p className="mt-12 font-mono text-sm text-muted-foreground">
                no articles match “{query}”.
              </p>
            ) : null}
          </>
        )}
      </div>
    </>
  );
}
