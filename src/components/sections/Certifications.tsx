import { motion } from "framer-motion";
import { Award, ExternalLink } from "lucide-react";
import { useContent } from "@/content/ContentProvider";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TiltCard } from "@/components/ui/tilt-card";

const EASE = [0.25, 0.1, 0, 1] as const;

/**
 * Certifications & credentials. Renders an honest empty state until the owner
 * adds real certificates — no placeholder credentials are ever invented.
 */
export function Certifications() {
  const { content } = useContent();
  const certs = content.certifications;

  return (
    <section
      id="certifications"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-6 py-16 md:py-24"
    >
      <SectionHeader
        index="05"
        eyebrow="credentials"
        title="Certifications"
        note="Certificates and credentials I have earned while building cloud & DevOps skills."
      />

      {certs.length === 0 ? (
        <div className="surface flex items-center gap-4 border-dashed p-6 text-muted-foreground">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted/40 text-brand">
            <Award className="h-5 w-5" />
          </span>
          <p className="text-sm">
            Certifications are being added here — check back soon.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certs.map((c, i) => (
            <TiltCard key={`${c.name}-${i}`} max={6}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
                className="glow-card surface group flex h-full items-start gap-4 p-5"
              >
                {c.image ? (
                  <img src={c.image} alt="" className="h-10 w-10 shrink-0 rounded object-contain" />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-brand/10 text-brand">
                    <Award className="h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-snug text-foreground">{c.name}</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {[c.issuer, c.year].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {c.url ? (
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Verify ${c.name}`}
                    className="shrink-0 text-muted-foreground transition-colors hover:text-brand"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : null}
              </motion.div>
            </TiltCard>
          ))}
        </div>
      )}
    </section>
  );
}
