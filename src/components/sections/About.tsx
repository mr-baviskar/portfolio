import { useContent } from "@/content/ContentProvider";
import { BentoCard } from "@/components/ui/BentoCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Journey } from "@/components/sections/about/Journey";
import { Education } from "@/components/sections/about/Education";
import { Certifications } from "@/components/sections/about/Certifications";
import { GitHubCommits } from "@/components/sections/about/GitHubCommits";

export function About() {
  const { content } = useContent();

  return (
    <section id="about" className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24">
      <SectionHeader index="01" eyebrow="about" title="About me" note={content.profile.taglineLine2} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <BentoCard label="bio" className="md:col-span-2">
          <div className="space-y-4">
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

        <BentoCard label="journey" className="md:col-span-1">
          <Journey />
        </BentoCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <BentoCard label="education">
          <Education />
        </BentoCard>
        <BentoCard label="activity">
          <GitHubCommits />
        </BentoCard>
      </div>

      {content.certifications.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-4">
          <BentoCard label="credentials">
            <Certifications />
          </BentoCard>
        </div>
      ) : null}
    </section>
  );
}
