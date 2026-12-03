import { Seo } from "@/components/Seo";
import { useTheme } from "@/hooks/useTheme";
import { SocialRow } from "@/components/ui/SocialRow";

export function BlogsPage() {
  const { resolvedTheme } = useTheme();
  const bg = resolvedTheme === "dark" ? "#2F2F2F" : "#F9F7F1";
  const fg = resolvedTheme === "dark" ? "#F9F7F1" : "#2F2F2F";

  return (
    <>
      <Seo
        title="Blogs | Yash Baviskar"
        description="Notes on cloud, DevOps and infrastructure by Yash Baviskar."
        path="/blogs"
      />
      <div
        className="relative z-10 min-h-screen transition-colors duration-500"
        style={{ backgroundColor: bg, color: fg }}
      >
        <div className="mx-auto max-w-3xl px-6 pb-24 pt-32">
          <p className="origin-left -rotate-1 font-handwriting text-2xl" style={{ opacity: 0.7 }}>
            the notebook
          </p>
          <h1 className="mt-1 font-serif text-5xl font-black leading-none tracking-tight">Blogs</h1>

          <div className="mt-10 rounded-2xl border p-8" style={{ borderColor: `${fg}26` }}>
            <p className="font-serif text-xl font-bold">No posts yet.</p>
            <p className="mt-2 text-sm leading-relaxed opacity-70">
              I'm documenting my cloud &amp; DevOps journey here soon. In the meantime, you can find my
              work and experiments on GitHub.
            </p>
            <div className="mt-6" style={{ color: fg }}>
              <SocialRow />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
