import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { MapPin } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { socialIcon, socialName, socialValue } from "@/components/ui/socialIcon";

/**
 * Hero — big name with a live status dot, a two-line intro and a row of social
 * icons on the left, and a pointer-tilt portrait card on the right. Both
 * columns use the site-wide section reveal (rise + fade on view), so the hero
 * plays the same animation as every other section on load/reload. The tilt uses
 * transform only and is disabled under prefers-reduced-motion. On scroll the
 * whole stage drifts up and fades as the next section takes over.
 */
export function Hero() {
  const { content } = useContent();
  const { profile } = content;
  const [hovered, setHovered] = useState<number | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  // Scroll-linked parallax: the stage eases up and fades out as it leaves the
  // viewport, so the hero reads as the opening beat of the page story.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : -64]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduceMotion ? 1 : 0.12]);

  // Reset/recover the fade state whenever the avatar source changes (the API
  // hydrates a different portrait than the bundled default). A cached image may
  // already be complete before onLoad attaches, so probe it directly too.
  useEffect(() => {
    const img = imgRef.current;
    setImgLoaded(Boolean(img && img.complete && img.naturalWidth > 0));
  }, [profile.avatar]);

  // Split the name so the status dot can sit on the final word, like the
  // reference's "Thanas R".
  const words = profile.name.trim().split(/\s+/);
  const lead = words.length > 1 ? words.slice(0, -1).join(" ") + " " : "";
  const tail = words[words.length - 1];

  return (
    <motion.section
      ref={sectionRef}
      id="hero"
      style={{ y: stageY, opacity: stageOpacity }}
      className="relative flex min-h-[50vh] items-center justify-center pb-[80px] pt-[60px] md:pt-[135px]"
    >
      <div
        className={`mx-5 grid w-full items-center gap-6 px-5 ${
          profile.avatar ? "max-w-[63rem] md:grid-cols-[1.15fr_0.85fr]" : "max-w-[42rem]"
        }`}
      >
        {/* Left — copy, uses the site-wide section reveal */}
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
        >
          <h1 className="font-hand flex items-baseline justify-center whitespace-nowrap text-7xl font-bold leading-[1.08] text-foreground sm:text-8xl md:justify-start md:text-9xl">
            {lead ? <span className="whitespace-pre">{lead}</span> : null}
            <span className="relative inline-block">
              <span className="sr-only"> </span>
              <span>{tail}</span>
              <span
                role="img"
                aria-label="Open to work"
                title="Open to work"
                className="absolute right-[-0.14em] top-[0.72em] h-3 w-3 rounded-full bg-[#43b581] ring-[3px] ring-background md:h-4 md:w-4"
              />
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-md text-center text-base leading-relaxed text-muted-foreground md:mx-0 md:text-left md:text-lg">
            {profile.taglineLine1}
            <br />
            {profile.taglineLine2}
          </p>

          {profile.location ? (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted-foreground md:justify-start">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden />
              <span>{profile.location}</span>
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-1 sm:gap-2 md:justify-start">
            {profile.socials.map((s, i) => {
              const Icon = socialIcon(s.href, s.label);
              const name = socialName(s.href, s.label);
              const text = socialValue(s.href, s.label);
              return (
                <div key={`${s.label}-${s.href}-${i}`} className="group relative">
                  <a
                    href={s.href}
                    target={s.href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    aria-label={name}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    className="tap-target flex items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:text-foreground"
                  >
                    <Icon className="h-7 w-7" />
                  </a>
                  <AnimatePresence>
                    {hovered === i ? (
                      <motion.span
                        initial={{ x: "-50%", y: 8, opacity: 0, scale: 0 }}
                        animate={{ x: "-50%", y: 0, opacity: 1, scale: 1 }}
                        exit={{ x: "-50%", y: 8, opacity: 0, scale: 0 }}
                        transition={{ duration: 0.1 }}
                        className="pointer-events-none absolute bottom-full left-1/2 mb-2 z-50 origin-bottom whitespace-nowrap rounded-md border border-border bg-background/80 px-3 py-1.5 text-sm font-medium text-foreground shadow-md backdrop-blur-md"
                      >
                        {text}
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Right — pointer-tilt portrait card, same reveal with a slight delay.
            On mobile it is placed first (above the copy); on md+ it returns to
            the right-hand column. Rendered only once the owner has uploaded an
            avatar, so no default or empty frame is ever shown. */}
        {profile.avatar ? (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="order-first flex w-full justify-center md:order-none md:justify-end"
        >
          <div
            className="group relative w-full max-w-[15rem] sm:max-w-[16.5rem] md:max-w-[18.5rem] lg:max-w-[20rem]"
            style={{ perspective: "800px" }}
          >
            {/* Brand glow behind the frame, matching the site accent. */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-5 rounded-[2.5rem] bg-brand/20 opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
            />
            <div
              onMouseLeave={(e) => {
                e.currentTarget.style.setProperty("--xRotation", "0deg");
                e.currentTarget.style.setProperty("--yRotation", "0deg");
              }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const xPct = (e.clientX - rect.left) / rect.width;
                const yPct = (e.clientY - rect.top) / rect.height;
                e.currentTarget.style.setProperty("--xRotation", `${(0.5 - yPct) * 16}deg`);
                e.currentTarget.style.setProperty("--yRotation", `${(xPct - 0.5) * 16}deg`);
              }}
              className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border-[1.5px] bg-card transition-transform duration-300 ease-out will-change-transform hover:[transform:rotateX(var(--xRotation))_rotateY(var(--yRotation))_scale(1.03)]"
              style={{
                borderColor: "var(--gradient-card-border)",
                boxShadow:
                  "0 0 0 1px hsl(var(--border)), 0 22px 45px -24px hsl(var(--foreground) / 0.35)",
              }}
            >
              <img
                ref={imgRef}
                src={profile.avatar}
                alt={profile.name}
                onLoad={() => setImgLoaded(true)}
                className={`relative h-full w-full object-cover transition-opacity duration-700 ${
                  imgLoaded ? "opacity-100" : "opacity-0"
                }`}
                loading="eager"
                decoding="async"
              />
              {/* Placeholder so the frame never reads as a broken, empty box
                  while the portrait is still downloading. */}
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-0 bg-muted transition-opacity duration-500 ${
                  imgLoaded ? "opacity-0" : "animate-pulse opacity-100"
                }`}
              />
            </div>
          </div>
        </motion.div>
        ) : null}
      </div>
    </motion.section>
  );
}
