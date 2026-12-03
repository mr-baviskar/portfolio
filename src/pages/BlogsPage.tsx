import { ArrowUpRight } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { SocialRow } from "@/components/ui/SocialRow";
import { Footer } from "@/components/layout/Footer";

export function BlogsPage() {
  const { content } = useContent();
  const posts = content.posts;

  return (
    <>
      <Seo
        title="Blogs | Yash Baviskar"
        description="Notes on cloud, DevOps and infrastructure by Yash Baviskar."
        path="/blogs"
      />
      <div className="relative z-10 mx-auto max-w-3xl px-6 pb-20 pt-28">
        <p className="mono-label text-brand">the notebook</p>
        <h1 className="mt-2 font-grotesk text-4xl font-bold tracking-tight text-foreground md:text-5xl">Blogs</h1>

        {posts.length === 0 ? (
          <div className="mt-10 rounded-lg border border-border bg-card p-8">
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
          <ul className="mt-10 space-y-4">
            {posts.map((post) => {
              const Wrapper = post.url ? "a" : "div";
              return (
                <li key={post.id}>
                  <Wrapper
                    {...(post.url
                      ? { href: post.url, target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="group block rounded-lg border border-border bg-card p-6 transition-colors hover:border-brand"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="mono-label text-muted-foreground">{post.date}</p>
                      {post.url ? (
                        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      ) : null}
                    </div>
                    <h2 className="mt-2 font-grotesk text-xl font-bold tracking-tight text-foreground">
                      {post.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                  </Wrapper>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <Footer />
    </>
  );
}
