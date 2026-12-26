import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Clock, Link2, Linkedin, Twitter } from "lucide-react";
import { toast } from "sonner";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { extractHeadings, InlineText, Markdown, plainText } from "@/lib/markdown";
import { formatDate, readingMinutes, relatedPosts } from "@/lib/blog";
import { PostCard } from "@/components/ui/PostCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Tag } from "@/components/ui/Tag";
import { cn } from "@/lib/utils";
import { smoothScrollTo } from "@/lib/smoothScroll";

function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    if (ids.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: [0, 1] },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { content } = useContent();
  const post = content.posts.find((p) => p.id === slug);
  const reduce = useReducedMotion();
  const articleRef = useRef<HTMLDivElement>(null);

  const headings = useMemo(() => extractHeadings(post?.body), [post?.body]);
  const toc = useMemo(() => headings.filter((h) => h.level <= 3), [headings]);
  const tocIds = useMemo(() => toc.map((h) => h.id), [toc]);
  const activeId = useActiveHeading(tocIds);

  const { scrollYProgress } = useScroll({
    target: articleRef,
    offset: ["start 0.2", "end 0.8"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 26, restDelta: 0.001 });
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    const unsub = progress.on("change", (v) => setPercent(Math.round(v * 100)));
    return () => unsub();
  }, [progress]);

  const related = useMemo(
    () => (post ? relatedPosts(content.posts, post, 3) : []),
    [content.posts, post],
  );

  if (!post) {
    return (
      <>
        <Seo title="Post not found | Yash Baviskar" path="/blogs" />
        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
          <p className="mono-label text-brand">404 · blog</p>
          <h1 className="mt-3 font-grotesk text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Article not found
          </h1>
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            The article you're looking for doesn't exist or has been moved.
          </p>
          <Link
            to="/blogs"
            className="group mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            back to blog
          </Link>
        </div>
      </>
    );
  }

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = encodeURIComponent(post.title);
  const encodedUrl = encodeURIComponent(shareUrl);
  const hasBody = Boolean(post.body?.trim());

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <>
      <Seo
        title={`${post.title} | Yash Baviskar`}
        description={plainText(post.excerpt)}
        path={`/blogs/${post.id}`}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-16 md:pt-20">
        <Breadcrumbs
          items={[{ label: "home", href: "/" }, { label: "blog", href: "/blogs" }, { label: post.title }]}
        />

        <motion.header
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mt-6 max-w-3xl"
        >
          {post.category ? <p className="mono-label text-brand">{post.category}</p> : null}
          <h1 className="mt-3 font-grotesk text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
            {post.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> {readingMinutes(post)} min read
            </span>
          </div>
          {post.tags?.length ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          ) : null}
        </motion.header>

        {post.cover ? (
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="surface mx-auto mt-8 max-w-4xl overflow-hidden"
          >
            <img src={post.cover} alt="" className="aspect-[16/8] w-full object-cover" />
          </motion.div>
        ) : null}

        <div className="mx-auto mt-10 grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div ref={articleRef} className="min-w-0">
            {/* Reading progress */}
            <div className="mb-6 flex items-center gap-3">
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                <motion.div style={{ scaleX: progress }} className="h-full origin-left bg-brand" />
              </div>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">{percent}%</span>
            </div>

            {hasBody ? (
              <Markdown source={post.body} />
            ) : (
              <div className="space-y-5">
                <p className="text-base leading-relaxed text-muted-foreground">
                  <InlineText text={post.excerpt} />
                </p>
                {post.url ? (
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
                  >
                    read the full article
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : null}
              </div>
            )}

            {/* Share */}
            <div className="mt-12 flex flex-wrap items-center gap-3 border-t border-border pt-6">
              <span className="mono-label text-muted-foreground">share</span>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X"
                className="tap-target inline-flex items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand hover:text-brand"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                className="tap-target inline-flex items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand hover:text-brand"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={copyLink}
                aria-label="Copy article link"
                className="tap-target inline-flex items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-brand hover:text-brand"
              >
                <Link2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Table of contents */}
          {toc.length > 1 ? (
            <aside className="hidden lg:block">
              <nav aria-label="Table of contents" className="sticky top-28">
                <p className="mono-label mb-3 text-muted-foreground">on this page</p>
                <ul className="space-y-1 border-l border-border">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          smoothScrollTo(h.id);
                        }}
                        className={cn(
                          "-ml-px block border-l-2 py-1 text-sm leading-snug transition-colors",
                          h.level === 3 ? "pl-6" : "pl-3",
                          activeId === h.id
                            ? "border-brand text-brand"
                            : "border-transparent text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          ) : null}
        </div>

        {/* Related */}
        {related.length > 0 ? (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-grotesk text-2xl font-bold tracking-tight text-foreground">Related articles</h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12">
          <Link
            to="/blogs"
            className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
          >
            ← all articles
          </Link>
        </div>
      </div>
    </>
  );
}
