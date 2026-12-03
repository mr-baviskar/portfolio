import { useContent } from "@/content/ContentProvider";
import { BentoCard } from "@/components/ui/BentoCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Journey } from "@/components/sections/about/Journey";
import { Education } from "@/components/sections/about/Education";
import { GitHubCommits } from "@/components/sections/about/GitHubCommits";

export function About() {
  const { content } = useContent();

  return (
    <section id="about" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-20">
      <SectionHeader index="01" eyebrow="profile" title="About" note={content.profile.taglineLine2} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
        <BentoCard label="readme.md" className="md:col-span-4">
          <div className="space-y-3">
            {content.profile.bio.map((para, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? "text-base leading-relaxed text-foreground/90"
                    : "text-sm leading-relaxed text-muted-foreground"
                }
              >
                {para}
              </p>
            ))}
          </div>
        </BentoCard>

        <BentoCard label="timeline" className="flex flex-col md:col-span-2 md:row-span-2">
          <Journey />
        </BentoCard>

        <BentoCard label="education" className="md:col-span-2">
          <Education />
        </BentoCard>

        <BentoCard label="activity" className="md:col-span-2">
          <GitHubCommits />
        </BentoCard>
      </div>
    </section>
  );
}
