import { motion, useReducedMotion } from "framer-motion";
import { profile } from "@/data/profile";
import { SocialRow } from "@/components/ui/SocialRow";

export function Hero() {
  const reduce = useReducedMotion();
  const [first, ...rest] = profile.name.split(" ");
  const last = rest.join(" ");

  return (
    <section
      id="hero"
      className="relative flex min-h-[50vh] items-center justify-center pb-[80px] pt-[60px] md:pt-[135px]"
    >
      <div className="mx-5 grid w-full max-w-[63rem] grid-cols-1 items-center gap-6 px-5 md:grid-cols-[1.15fr_0.85fr]">
        <motion.div
          initial={{ x: reduce ? 0 : -60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0, 1] }}
        >
          <h1 className="relative -left-2 flex items-baseline whitespace-nowrap font-grotesk text-6xl font-bold leading-[1.08] tracking-normal text-foreground sm:text-7xl md:text-8xl">
            <span>{first}</span>
            <span className="relative inline-block">
              <span className="ml-[0.14em]">{last}</span>
              <span
                title="Available"
                className="absolute right-[-0.07em] top-[0.75em] h-3 w-3 rounded-full bg-[hsl(153_46%_49%)] ring-[3px] ring-background md:h-4 md:w-4 md:ring-[3.25px]"
                aria-label="Available"
              />
            </span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
            {profile.taglineLine1} ツ
            <br />
            {profile.taglineLine2}
          </p>

          <SocialRow className="mt-8" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.25, 0.1, 0, 1] }}
          className="flex justify-center md:justify-end"
        >
          <img
            src={profile.avatar}
            alt={`${profile.name} avatar`}
            width={288}
            height={288}
            className="h-56 w-56 rounded-2xl border border-border object-cover md:h-72 md:w-72"
            loading="eager"
          />
        </motion.div>
      </div>
    </section>
  );
}
