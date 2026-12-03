import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { Seo } from "@/components/Seo";
import { profile } from "@/data/profile";

export function ResumePage() {
  return (
    <>
      <Seo
        title="Resume | Yash Baviskar"
        description="View and download the resume of Yash Baviskar — Junior Cloud Support Engineer."
        path="/resume"
      />
      <div className="relative z-10 min-h-screen">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mx-auto mt-4 flex w-full max-w-4xl items-center justify-between gap-3 px-4 pb-4 pt-24 md:mt-0 md:px-5"
        >
          <h1 className="shrink-0 font-grotesk text-3xl font-black uppercase leading-none text-foreground md:text-5xl">
            Resume
          </h1>
          <div className="flex items-center gap-2">
            <a
              href={profile.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-lg border border-foreground/20 px-4 py-2 text-sm font-semibold text-foreground transition-all duration-300 hover:bg-foreground hover:text-background"
            >
              <FileText className="h-4 w-4" /> Open as PDF
            </a>
            <a
              href={profile.resumePath}
              download="Yash-Baviskar-Resume.pdf"
              className="flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              <Download className="h-4 w-4" /> Download
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 pb-8 md:px-6"
        >
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <object
              data={profile.resumePath}
              type="application/pdf"
              className="h-[70vh] w-full"
              aria-label="Resume preview"
            >
              <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
                <p className="text-sm text-muted-foreground">
                  Inline PDF preview isn't supported here.
                </p>
                <a
                  href={profile.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background"
                >
                  Open resume
                </a>
              </div>
            </object>
          </div>
        </motion.div>
      </div>
    </>
  );
}
