import { profile } from "@/data/profile";
import { BentoCard } from "@/components/ui/BentoCard";
import { Journey } from "@/components/sections/about/Journey";
import { Education } from "@/components/sections/about/Education";
import { GitHubCommits } from "@/components/sections/about/GitHubCommits";

export function About() {
  return (
    <section id="about" className="relative w-full py-12 pt-0">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {/* About Me */}
          <BentoCard className="order-1 min-h-[10rem] md:order-2 md:col-span-4">
            <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground md:text-3xl">
              About Me
            </h3>
            {profile.bio.map((para) => (
              <p key={para} className="mt-3 font-['Inter'] text-base leading-relaxed text-muted-foreground">
                {para}
              </p>
            ))}
          </BentoCard>

          {/* Journey */}
          <BentoCard className="order-2 flex flex-col justify-between md:order-1 md:col-span-2 md:row-span-2">
            <Journey />
          </BentoCard>

          {/* Education */}
          <BentoCard className="order-3 min-h-[8rem] md:col-span-2">
            <Education />
          </BentoCard>

          {/* GitHub commits (reference bento cell) */}
          <BentoCard className="order-4 min-h-[8rem] md:col-span-2">
            <GitHubCommits />
          </BentoCard>
        </div>
      </div>
    </section>
  );
}
