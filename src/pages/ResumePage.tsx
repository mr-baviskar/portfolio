import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { Seo } from "@/components/Seo";
import { useContent } from "@/content/ContentProvider";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import LightRays from "@/components/ui/LightRays";

type PreviewKind = "pdf" | "image" | "other";

const IMAGE_RE = /\.(png|jpe?g|webp|gif|svg|avif|bmp)$/i;

/** Guess how to preview the file from its extension, when the path has one. */
function kindFromPath(path: string): PreviewKind | null {
  const clean = path.split(/[?#]/)[0];
  if (/\.pdf$/i.test(clean)) return "pdf";
  if (IMAGE_RE.test(clean)) return "image";
  return null;
}

/**
 * Works out the right inline preview for the owner's résumé.
 *
 * Uploaded files live at opaque `/api/media/<id>` URLs with no extension, so
 * when the path has none we ask the server for its Content-Type. Returns null
 * while that lookup is in flight so we never flash the wrong viewer.
 */
function usePreviewKind(path: string): PreviewKind | null {
  const [kind, setKind] = useState<PreviewKind | null>(() => kindFromPath(path));
  useEffect(() => {
    const known = kindFromPath(path);
    if (known) {
      setKind(known);
      return;
    }
    let cancelled = false;
    setKind(null);
    fetch(path, { method: "HEAD" })
      .then((res) => {
        const type = res.headers.get("content-type") ?? "";
        if (cancelled) return;
        setKind(type.includes("pdf") ? "pdf" : type.startsWith("image/") ? "image" : "other");
      })
      .catch(() => {
        // Blocked or unreachable — assume a PDF, the most common résumé format.
        if (!cancelled) setKind("pdf");
      });
    return () => {
      cancelled = true;
    };
  }, [path]);
  return kind;
}

export function ResumePage() {
  const { content } = useContent();
  const resumePath = content.profile.resumePath;
  const resumeImage = (content.profile.resumeImage ?? "").trim();
  const hasImage = resumeImage !== "";
  // The image field drives the inline preview; otherwise we auto-detect the
  // format of the PDF/link field (PDF viewer, image, or a graceful fallback).
  const detected = usePreviewKind(resumePath);
  const kind: PreviewKind | null = hasImage ? "image" : detected;
  const previewSrc = hasImage ? resumeImage : resumePath;
  // The buttons always target the PDF field, falling back to the image when no
  // separate file is set.
  const fileHref = resumePath || resumeImage;
  // Hide the browser's built-in PDF toolbar/chrome in the embedded preview —
  // the "open" / "download" buttons above are the intended controls.
  const viewerSrc = `${resumePath}#toolbar=0&navpanes=0&scrollbar=0&statusbar=0`;
  const ext = fileHref.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? "pdf";
  const openLabel = resumePath ? "open as pdf" : "open image";

  const fallback = (
    <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
      <p className="text-sm text-muted-foreground">This file can't be previewed inline.</p>
      <a
        href={fileHref}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-brand px-5 py-2 font-mono text-xs uppercase tracking-wider text-brand-foreground"
      >
        open resume
      </a>
    </div>
  );

  return (
    <>
      <Seo
        title="Resume | Yash Baviskar"
        description="View and download the resume of Yash Baviskar — Junior Cloud Support Engineer."
        path="/resume"
      />
      <div className="relative min-h-screen">
        <LightRays className="opacity-60" />
        <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 pb-14 pt-14 md:pt-16">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "resume" }]} />

        {/* Header row: title left, actions right */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-6 flex flex-wrap items-end justify-between gap-4 pb-6"
        >
          <div>
            <p className="mono-label text-brand">the one-pager</p>
            <h1 className="mt-2 font-grotesk text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Résumé
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={fileHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open resume in new tab"
              className="tap-target flex items-center gap-2 rounded-lg border border-foreground/20 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <FileText className="h-4 w-4" />
              {openLabel}
            </a>
            <a
              href={fileHref}
              download={`Yash-Bavaskar-Resume.${ext}`}
              aria-label="Download resume"
              className="tap-target flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-background transition-opacity hover:opacity-90"
            >
              <Download className="h-4 w-4" />
              download
            </a>
          </div>
        </motion.div>

        {/* Resume document in a rounded card. For images the card shrink-wraps
            the artwork so it aligns exactly to the image — no inner white space. */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-1 items-start justify-center"
        >
          <div
            className={
              kind === "image"
                ? "w-fit max-w-full overflow-hidden rounded-2xl border border-border bg-card"
                : "w-full overflow-hidden rounded-2xl border border-border bg-card"
            }
            style={{ boxShadow: "0 8px 40px hsl(var(--foreground) / 0.06)" }}
          >
            {kind === null ? (
              <div className="flex h-[78vh] items-center justify-center bg-muted/20">
                <span className="mono-label animate-pulse text-muted-foreground">loading preview…</span>
              </div>
            ) : kind === "image" ? (
              <img
                src={previewSrc}
                alt="Résumé preview"
                className="block max-h-[88vh] w-auto max-w-full object-contain"
              />
            ) : kind === "pdf" ? (
              <object
                data={viewerSrc}
                type="application/pdf"
                className="block h-[78vh] w-full"
                aria-label="Resume preview"
              >
                {fallback}
              </object>
            ) : (
              <div className="flex h-[78vh] items-center justify-center">{fallback}</div>
            )}
          </div>
        </motion.div>
        </div>
      </div>
    </>
  );
}
