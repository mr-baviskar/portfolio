import { Link } from "react-router-dom";
import { ArrowUpRight, Clock } from "lucide-react";
import type { PostContent } from "@/content/types";
import { formatDate, readingMinutes } from "@/lib/blog";
import { Tag } from "@/components/ui/Tag";
import { InlineText } from "@/lib/markdown";
import { TiltCard } from "@/components/ui/tilt-card";
import { cn } from "@/lib/utils";

function Cover({ post, className }: { post: PostContent; className?: string }) {
  if (post.cover) {
    return (
      <img
        src={post.cover}
        alt=""
        loading="lazy"
        className={cn("h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]", className)}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-secondary",
        className,
      )}
    >
      <span className="font-grotesk text-2xl font-bold text-muted-foreground/50">
        {post.title.slice(0, 2).toUpperCase() || "PS"}
      </span>
    </div>
  );
}

export function PostCard({ post, className }: { post: PostContent; className?: string }) {
  return (
    <TiltCard max={6}>
      <Link
        to={`/blogs/${post.id}`}
        className={cn(
          "group surface card-hover flex h-full flex-col overflow-hidden",
          className,
        )}
      >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-secondary">
        <Cover post={post} />
        {post.category ? (
          <span className="absolute left-3 top-3 rounded-full border border-border bg-background/85 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-foreground backdrop-blur">
            {post.category}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {readingMinutes(post)} min
          </span>
        </div>
        <h3 className="mt-2 font-grotesk text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-brand">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          <InlineText text={post.excerpt} />
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {(post.tags ?? []).slice(0, 3).map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
      </Link>
    </TiltCard>
  );
}
