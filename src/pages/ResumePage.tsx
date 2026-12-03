import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { Footer } from "@/components/layout/Footer";

export function ResumePage() {
  const { content } = useContent();
  const resumePath = content.profile.resumePath;

  return (
    <>
      <Seo
        title="Resume | Yash Baviskar"
        description="View and download the resume of Yash Baviskar — Junior Cloud Support Engineer."
        path="/resume"
      />
      <div className="relative z-10 mx-auto max-w-4xl px-6 pb-20 pt-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <p className="mono-label text-brand">document</p>
            <h1 className="mt-2 font-grotesk text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Résumé
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
            >
              <FileText className="h-4 w-4" /> open pdf
            </a>
            <a
              href={resumePath}
              download="Yash-Bavaskar-Resume.pdf"
              className="flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
            >
              <Download className="h-4 w-4" /> download
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-8 overflow-hidden rounded-lg border border-border bg-card"
        >
          <object
            data={resumePath}
            type="application/pdf"
            className="h-[75vh] w-full"
            aria-label="Resume preview"
          >
            <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
              <p className="text-sm text-muted-foreground">Inline PDF preview isn't supported here.</p>
              <a
                href={resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-brand px-4 py-2 font-mono text-xs uppercase tracking-wider"
              >
                open resume
              </a>
            </div>
          </object>
        </motion.div>
      </div>
      <Footer />
    </>
  );
}
