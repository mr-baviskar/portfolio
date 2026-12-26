import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Seo } from "@/components/Seo";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

/** Mime type → file extension, for the download filename. */
const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "application/pdf": "pdf",
};

type Kind = "image" | "pdf" | "other";

const EASE = [0.16, 1, 0.3, 1] as const;
const MIN_SCALE = 1;
const MAX_SCALE = 6;

const CARD_SHADOW = { boxShadow: "0 18px 60px hsl(var(--foreground) / 0.09)" };
const RESET_VIEW = { scale: 1, x: 50, y: 50, px: 0, py: 0 };

/** Faint transparency checkerboard behind the image, media-viewer style. */
const CHECKER: CSSProperties = {
  backgroundColor: "hsl(var(--card))",
  backgroundImage:
    "linear-gradient(45deg, hsl(var(--foreground) / 0.035) 25%, transparent 25%, transparent 75%, hsl(var(--foreground) / 0.035) 75%), linear-gradient(45deg, hsl(var(--foreground) / 0.035) 25%, transparent 25%, transparent 75%, hsl(var(--foreground) / 0.035) 75%)",
  backgroundSize: "22px 22px",
  backgroundPosition: "0 0, 11px 11px",
};

const TOOL_BTN =
  "tap-target inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5 font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15 sm:px-3";
const TOOL_BTN_PRIMARY =
  "tap-target inline-flex items-center gap-1.5 rounded-full bg-foreground px-2.5 py-1.5 font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/20 sm:px-3";
const ZOOM_BTN =
  "tap-target inline-flex items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/25 disabled:pointer-events-none disabled:opacity-30";

const KIND_LABEL: Record<Kind, string> = { image: "image", pdf: "document", other: "file" };
const KIND_ICON: Record<Kind, typeof ImageIcon> = {
  image: ImageIcon,
  pdf: FileText,
  other: FileText,
};

/** Compact round control in the viewer's bottom bar. */
function ZoomButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={ZOOM_BTN}
    >
      {children}
    </button>
  );
}

/** Shared rounded surface for every state, so the card language matches the site. */
function ViewerShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("surface overflow-hidden", className)} style={CARD_SHADOW}>
      {children}
    </div>
  );
}

/** Small pill that states what the file is — matches the site's tag chips. */
function KindBadge({ kind }: { kind: Kind }) {
  const Icon = KIND_ICON[kind];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1 font-mono text-[0.68rem] uppercase tracking-wider text-muted-foreground">
      <Icon className="h-3 w-3 text-brand" aria-hidden />
      {KIND_LABEL[kind]}
    </span>
  );
}

/**
 * Styled viewer for an uploaded file, reached when a browser opens an
 * `/api/media/<id>` link directly (the API redirects document navigations
 * here). It matches the rest of the site — same nav, breadcrumbs, cards and
 * typography — instead of the browser's bare image view.
 *
 * The card wraps the file in a small toolbar (filename + actions) and, for
 * images, a bottom bar with zoom controls. Clicking the image zooms toward
 * the point you clicked; dragging pans while zoomed; Escape / reset returns
 * to fit. Everything reflows for mobile.
 */
export function MediaViewerPage() {
  const { id = "" } = useParams<{ id: string }>();
  const src = `/api/media/${id}`;
  const reduce = useReducedMotion();

  const [kind, setKind] = useState<Kind | null>(null);
  const [mime, setMime] = useState("");
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Image zoom state.
  const imgRef = useRef<HTMLImageElement>(null);
  const [scale, setScale] = useState(RESET_VIEW.scale);
  const [origin, setOrigin] = useState({ x: RESET_VIEW.x, y: RESET_VIEW.y });
  const [pan, setPan] = useState({ x: RESET_VIEW.px, y: RESET_VIEW.py });
  const [dragging, setDragging] = useState(false);
  const drag = useRef({ active: false, moved: 0, sx: 0, sy: 0, px: 0, py: 0 });

  // Uploaded files have no extension in the URL, so ask the server for the
  // real Content-Type before deciding how to render it.
  useEffect(() => {
    let cancelled = false;
    setKind(null);
    setMissing(false);
    fetch(src, { method: "HEAD" })
      .then((res) => {
        if (cancelled) return;
        if (!res.ok) {
          setMissing(true);
          return;
        }
        const type = res.headers.get("content-type") ?? "";
        setMime(type);
        setKind(type.startsWith("image/") ? "image" : type.includes("pdf") ? "pdf" : "other");
      })
      .catch(() => {
        // Couldn't probe it — assume an image and let the <img> try.
        if (!cancelled) setKind("image");
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  // Fresh view whenever a different file is shown.
  useEffect(() => {
    setScale(RESET_VIEW.scale);
    setOrigin({ x: RESET_VIEW.x, y: RESET_VIEW.y });
    setPan({ x: RESET_VIEW.px, y: RESET_VIEW.py });
    setDragging(false);
    drag.current = { active: false, moved: 0, sx: 0, sy: 0, px: 0, py: 0 };
  }, [id]);

  // Escape leaves a zoomed view.
  useEffect(() => {
    if (scale <= MIN_SCALE) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setScale(RESET_VIEW.scale);
      setOrigin({ x: RESET_VIEW.x, y: RESET_VIEW.y });
      setPan({ x: RESET_VIEW.px, y: RESET_VIEW.py });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [scale]);

  const resetView = () => {
    setScale(RESET_VIEW.scale);
    setOrigin({ x: RESET_VIEW.x, y: RESET_VIEW.y });
    setPan({ x: RESET_VIEW.px, y: RESET_VIEW.py });
  };

  const applyZoom = (next: number) => {
    const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, next));
    setScale(clamped);
    if (clamped === MIN_SCALE) {
      setOrigin({ x: RESET_VIEW.x, y: RESET_VIEW.y });
      setPan({ x: RESET_VIEW.px, y: RESET_VIEW.py });
    }
  };

  /** Keep the panned image within its own bounds. */
  const clampPan = (x: number, y: number, s: number) => {
    const el = imgRef.current;
    if (!el) return { x, y };
    const maxX = (el.offsetWidth * (s - 1)) / 2;
    const maxY = (el.offsetHeight * (s - 1)) / 2;
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) };
  };

  const onImageClick = (e: ReactMouseEvent<HTMLImageElement>) => {
    // Ignore the click that ends a drag.
    if (drag.current.moved > 6) {
      drag.current.moved = 0;
      return;
    }
    if (scale > MIN_SCALE) {
      resetView();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
    setScale(2.5);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (scale <= MIN_SCALE) return;
    drag.current = { active: true, moved: 0, sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.sx;
    const dy = e.clientY - drag.current.sy;
    drag.current.moved = Math.max(drag.current.moved, Math.abs(dx) + Math.abs(dy));
    setPan(clampPan(drag.current.px + dx, drag.current.py + dy, scale));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* capture may already be gone */
    }
  };

  const filename = `media-${id.slice(0, 8) || "file"}.${EXT[mime] ?? "bin"}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Link copied");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  const fallback = (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center sm:py-16">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-secondary/60 text-muted-foreground">
        <FileText className="h-5 w-5" aria-hidden />
      </span>
      <div>
        <p className="font-grotesk text-base font-bold text-foreground">
          {missing ? "This file no longer exists" : "Can't preview this file"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {missing
            ? "It may have been removed, or the link is wrong."
            : "This file type can't be shown inline — open it in a new tab instead."}
        </p>
      </div>
      {!missing ? (
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-brand px-5 py-2 font-mono text-xs uppercase tracking-wider text-brand-foreground"
        >
          open file
        </a>
      ) : (
        <Link
          to="/"
          className="rounded-full border border-border px-5 py-2 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
        >
          back home
        </Link>
      )}
    </div>
  );

  // Toolbar shared by every kind: filename on the left, actions on the right.
  const toolbar = (
    <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/60 px-2.5 py-2 sm:px-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-foreground/5 text-muted-foreground">
          {kind === "image" ? (
            <ImageIcon className="h-3.5 w-3.5" aria-hidden />
          ) : (
            <FileText className="h-3.5 w-3.5" aria-hidden />
          )}
        </span>
        <span className="truncate font-mono text-[0.72rem] text-muted-foreground">{filename}</span>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <button type="button" onClick={copyLink} aria-label="Copy link" className={TOOL_BTN}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{copied ? "copied" : "copy"}</span>
        </button>
        <a href={src} download={filename} aria-label="Download file" className={TOOL_BTN_PRIMARY}>
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">download</span>
        </a>
      </div>
    </div>
  );

  return (
    <>
      <Seo title="Media | Yash Baviskar" description="An uploaded file." path={`/media/${id}`} />
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-24 pt-14 sm:px-6 sm:pt-16 md:pt-20">
        <Breadcrumbs items={[{ label: "home", href: "/" }, { label: "media" }]} />

        <motion.header
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mt-6 pb-6 sm:mt-8"
        >
          <p className="mono-label text-brand">uploaded media</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <h1 className="font-grotesk text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              Media viewer
            </h1>
            {kind ? <KindBadge kind={kind} /> : null}
          </div>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
            <span className="truncate">{filename}</span>
            <span className="hidden h-3 w-px bg-border sm:inline-block" aria-hidden />
            <span className="truncate opacity-70" title={id}>
              id {id}
            </span>
          </p>
        </motion.header>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
          className="flex flex-1 items-center justify-center"
        >
          {missing ? (
            <ViewerShell className="w-full max-w-md">{fallback}</ViewerShell>
          ) : kind === null ? (
            <ViewerShell className="w-full sm:w-[22rem]">
              <div className="flex h-56 items-center justify-center sm:h-64">
                <span className="mono-label animate-pulse text-muted-foreground">
                  loading preview…
                </span>
              </div>
            </ViewerShell>
          ) : kind === "image" ? (
            // On mobile the card spans the width; from sm up it shrink-wraps
            // the image so the toolbar and bottom bar hug it exactly.
            <ViewerShell className="flex w-full flex-col sm:w-fit sm:min-w-[min(100%,22rem)]">
              {toolbar}

              <div
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="relative flex items-center justify-center overflow-hidden p-2 sm:p-3"
                style={{ ...CHECKER, touchAction: scale > MIN_SCALE ? "none" : "auto" }}
              >
                <img
                  ref={imgRef}
                  src={src}
                  alt="Uploaded media"
                  draggable={false}
                  onClick={onImageClick}
                  className="block max-h-[54vh] w-auto max-w-full select-none rounded-md object-contain sm:max-h-[68vh]"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
                    transformOrigin: `${origin.x}% ${origin.y}%`,
                    transition:
                      dragging || reduce ? "none" : "transform 0.3s cubic-bezier(0.16,1,0.3,1)",
                    cursor: scale > MIN_SCALE ? (dragging ? "grabbing" : "grab") : "zoom-in",
                  }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-border bg-secondary/60 px-2.5 py-1.5 sm:gap-3 sm:px-3">
                <div className="flex items-center gap-0.5">
                  <ZoomButton
                    label="Zoom out"
                    onClick={() => applyZoom(scale / 1.5)}
                    disabled={scale <= MIN_SCALE}
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </ZoomButton>
                  <span className="min-w-9 select-none text-center font-mono text-[0.7rem] tabular-nums text-muted-foreground">
                    {Math.round(scale * 100)}%
                  </span>
                  <ZoomButton
                    label="Zoom in"
                    onClick={() => applyZoom(scale * 1.5)}
                    disabled={scale >= MAX_SCALE}
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </ZoomButton>
                  <span className="mx-1 h-4 w-px bg-border" aria-hidden />
                  <ZoomButton label="Reset zoom" onClick={resetView} disabled={scale <= MIN_SCALE}>
                    <Maximize2 className="h-3.5 w-3.5" />
                  </ZoomButton>
                </div>
                <span className="truncate font-mono text-[0.62rem] uppercase tracking-wider text-muted-foreground sm:hidden">
                  {scale > MIN_SCALE ? "drag to pan" : "tap to zoom"}
                </span>
                <span className="hidden truncate font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground sm:inline">
                  {scale > MIN_SCALE ? "drag to pan · esc to reset" : "click to zoom"}
                </span>
              </div>
            </ViewerShell>
          ) : kind === "pdf" ? (
            <ViewerShell className="w-full">
              {toolbar}
              <object
                data={`${src}#toolbar=0&navpanes=0&scrollbar=0&statusbar=0`}
                type="application/pdf"
                className="block h-[68vh] w-full sm:h-[78vh]"
                aria-label="Document preview"
              >
                {fallback}
              </object>
            </ViewerShell>
          ) : (
            <ViewerShell className="w-full max-w-md">
              {toolbar}
              {fallback}
            </ViewerShell>
          )}
        </motion.div>
      </div>
    </>
  );
}
