import { useContent } from "@/content/ContentProvider";
import { Prose } from "@/lib/markdown";
import { BentoCard } from "@/components/ui/BentoCard";
import { Journey } from "@/components/sections/about/Journey";
import { Education } from "@/components/sections/about/Education";
import { GitHubCommits } from "@/components/sections/about/GitHubCommits";

/**
 * About — a 6-column bento: "About Me" (4 cols) beside a tall "Journey"
 * timeline (2 cols, 2 rows), with "Education" and the GitHub activity chart
 * filling the row beneath. Mirrors the reference layout/order.
 */
export function About() {
  const { content } = useContent();

  return (
    <section id="about" className="relative w-full scroll-mt-20 pb-20 pt-0 md:pb-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* About Me */}
          <BentoCard delay={0} className="order-1 min-h-[10rem] md:order-2 md:col-span-4">
            <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              About Me
            </h3>
            {content.profile.bio.map((para, i) => (
              <Prose
                key={i}
                source={para}
                className="mt-3 text-base leading-relaxed text-muted-foreground"
              />
            ))}
          </BentoCard>

          {/* Journey — tall card on the left */}
          <BentoCard delay={0.08} className="order-2 flex flex-col justify-between md:order-1 md:col-span-2 md:row-span-2">
            <Journey />
          </BentoCard>

          {/* Education */}
          <BentoCard delay={0.16} className="order-3 min-h-[8rem] md:col-span-2">
            <Education />
          </BentoCard>

          {/* GitHub activity */}
          <BentoCard delay={0.24} className="order-4 min-h-[8rem] md:col-span-2">
            <GitHubCommits />
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
