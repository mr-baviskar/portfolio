import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { sortedByDate } from "@/lib/blog";
import { PostCard } from "@/components/ui/PostCard";
import { SectionHeader } from "@/components/ui/SectionHeader";

/**
 * Home-page teaser for the blog. Renders nothing until the owner has published
 * articles, so an empty blog never leaves a dead section on the landing page.
 */
export function LatestPosts() {
  const { content } = useContent();
  const posts = sortedByDate(content.posts).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section id="writing" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader index="06" eyebrow="notes" title="Latest writing" className="mb-0" />
        <Link
          to="/blogs"
          className="mb-1 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
        >
          all articles
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </section>
  );
}
