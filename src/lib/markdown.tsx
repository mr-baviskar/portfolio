import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A tiny, dependency-free Markdown subset renderer.
 *
 * It supports headings, paragraphs, ordered and unordered lists, fenced code
 * blocks, blockquotes, horizontal rules and the usual inline marks (code,
 * bold, italic, underline, strikethrough, links). Paragraphs may carry a
 * leading `:::left|center|right|justify` directive for text alignment. It
 * emits React elements directly — nothing is ever injected as raw HTML, so
 * owner-authored content can never become an XSS vector.
 */

export interface Heading {
  id: string;
  text: string;
  level: number;
}

/** Block-level text alignment, set from the admin toolbar. */
export type Align = "left" | "center" | "right" | "justify";

type RawBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "paragraph"; text: string; align?: Align }
  | { type: "code"; lang: string; code: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "quote"; text: string }
  | { type: "hr" };

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseBlocks(src: string): RawBlock[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const blocks: RawBlock[] = [];
  let i = 0;

  const isBlockStart = (line: string) =>
    /^\s*$/.test(line) ||
    /^#{1,6}\s/.test(line) ||
    /^```/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+\.\s+/.test(line) ||
    /^\s*>/.test(line) ||
    /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);

  while (i < lines.length) {
    const line = lines[i];

    if (/^\s*$/.test(line)) {
      i++;
      continue;
    }

    const fence = /^```(\w+)?\s*$/.exec(line);
    if (fence) {
      const lang = fence[1] ?? "";
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        buf.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume closing fence
      blocks.push({ type: "code", lang, code: buf.join("\n") });
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: "heading", level: heading[1].length, text: heading[2].trim() });
      i++;
      continue;
    }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: buf.join(" ") });
      continue;
    }

    const ul = /^\s*[-*+]\s+/.test(line);
    const ol = /^\s*\d+\.\s+/.test(line);
    if (ul || ol) {
      const ordered = ol;
      const re = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
      const items: string[] = [];
      while (i < lines.length) {
        const mm = re.exec(lines[i]);
        if (!mm) break;
        items.push(mm[1]);
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const buf: string[] = [];
    let align: Align | undefined;
    const pushLine = (l: string) => {
      // A `:::align` directive at the start of any line sets the paragraph's
      // alignment and is stripped from the rendered text.
      const m = /^:::(left|center|right|justify)\s+([\s\S]*)$/.exec(l);
      if (m) {
        align = m[1] as Align;
        buf.push(m[2]);
      } else {
        buf.push(l);
      }
    };
    pushLine(line);
    i++;
    while (i < lines.length && !isBlockStart(lines[i])) {
      pushLine(lines[i]);
      i++;
    }
    blocks.push({ type: "paragraph", text: buf.join(" "), align });
  }

  return blocks;
}

interface ParsedDoc {
  blocks: (RawBlock & { id?: string })[];
  headings: Heading[];
}

/** Parse once; both the renderer and the TOC builder consume this. */
export function parseMarkdown(src: string | undefined): ParsedDoc {
  if (!src) return { blocks: [], headings: [] };
  const used = new Map<string, number>();
  const headings: Heading[] = [];
  const blocks = parseBlocks(src).map((block) => {
    if (block.type !== "heading") return block;
    const base = slugifyHeading(block.text) || "section";
    const seen = used.get(base) ?? 0;
    used.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen}`;
    headings.push({ id, text: block.text, level: block.level });
    return { ...block, id };
  });
  return { blocks, headings };
}

export function extractHeadings(src?: string): Heading[] {
  return parseMarkdown(src).headings;
}

const INLINE_RE =
  /(`[^`]+`)|(\*\*[^*]+\*\*)|(\+\+[^+]+\+\+)|(~~[^~]+~~)|(\*[^*]+\*)|(_[^_]+_)|(\[[^\]]+\]\([^)]+\))/g;

export function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = INLINE_RE.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    const key = `${keyPrefix}-${k++}`;

    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("++")) {
      nodes.push(
        <u key={key} className="underline decoration-foreground/40 underline-offset-2">
          {token.slice(2, -2)}
        </u>,
      );
    } else if (token.startsWith("~~")) {
      nodes.push(
        <del key={key} className="text-muted-foreground/80">
          {token.slice(2, -2)}
        </del>,
      );
    } else if (token.startsWith("[")) {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)!;
      const href = link[2];
      const external = /^https?:\/\//.test(href);
      nodes.push(
        <a
          key={key}
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="text-brand underline decoration-brand/40 underline-offset-2 transition-colors hover:decoration-brand"
        >
          {link[1]}
        </a>,
      );
    } else {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    }
    last = INLINE_RE.lastIndex;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Inline-only formatting for compact places (list items, card excerpts). */
export function InlineText({ text }: { text?: string }) {
  if (!text) return null;
  return <>{renderInline(text, "in")}</>;
}

/**
 * Flatten Markdown to plain text for non-HTML contexts (meta / Open Graph
 * descriptions), so formatting markers never leak into share previews.
 */
export function plainText(src?: string): string {
  if (!src) return "";
  return src
    .replace(/^:::(?:left|center|right|justify)\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\+\+([^+]+)\+\+/g, "$1")
    .replace(/~~([^~]+)~~/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/_([^_]+)_/g, "$1")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Render a Markdown string as React nodes inside a styled article wrapper. */
export function Markdown({ source }: { source?: string }) {
  const { blocks } = parseMarkdown(source);
  if (blocks.length === 0) return null;

  return (
    <div className="article-md max-w-none">
      {blocks.map((block, bi) => {
        const key = `b-${bi}`;
        switch (block.type) {
          case "heading": {
            const size =
              block.level <= 2
                ? "text-2xl md:text-3xl"
                : block.level === 3
                  ? "text-xl md:text-2xl"
                  : "text-lg";
            return (
              <h2 key={key} id={block.id} className={`scroll-mt-28 font-grotesk font-bold tracking-tight text-foreground ${size}`}>
                {renderInline(block.text, key)}
              </h2>
            );
          }
          case "code":
            return (
              <pre
                key={key}
                className="my-5 overflow-x-auto rounded-[var(--radius)] border border-border bg-muted/50 p-4 text-sm"
              >
                <code className="font-mono text-[0.85em] text-foreground">{block.code}</code>
              </pre>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={key}
                className={`my-4 space-y-1.5 pl-5 ${block.ordered ? "list-decimal" : "list-disc"} marker:text-brand`}
              >
                {block.items.map((item, ii) => (
                  <li key={ii} className="leading-relaxed text-muted-foreground">
                    {renderInline(item, `${key}-${ii}`)}
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote
                key={key}
                className="my-5 border-l-2 border-brand/50 pl-4 text-muted-foreground italic"
              >
                {renderInline(block.text, key)}
              </blockquote>
            );
          case "hr":
            return <hr key={key} className="my-8 border-border" />;
          case "paragraph":
          default:
            return (
              <p
                key={key}
                className="md-p my-4 leading-relaxed text-muted-foreground"
                style={block.align ? { textAlign: block.align } : undefined}
              >
                {renderInline(block.text, key)}
              </p>
            );
        }
      })}
    </div>
  );
}

/**
 * Render Markdown for inline prose fields (bio paragraphs, descriptions…) that
 * keep the surrounding typography. The host passes the paragraph class so each
 * section keeps its own sizing; only the inline marks are applied.
 */
export function Prose({ source, className }: { source?: string; className?: string }) {
  const { blocks } = parseMarkdown(source);
  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block, bi) => {
        const key = `pr-${bi}`;
        switch (block.type) {
          case "heading": {
            const size = block.level <= 2 ? "text-lg md:text-xl" : "text-base md:text-lg";
            return (
              <h3
                key={key}
                className={cn("mt-4 font-grotesk font-bold tracking-tight text-foreground first:mt-0", size)}
              >
                {renderInline(block.text, key)}
              </h3>
            );
          }
          case "code":
            return (
              <pre
                key={key}
                className="my-3 overflow-x-auto rounded-[var(--radius)] border border-border bg-muted/50 p-3 text-xs"
              >
                <code className="font-mono text-foreground">{block.code}</code>
              </pre>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={key}
                className={cn(
                  "my-2 space-y-1 pl-5",
                  block.ordered ? "list-decimal" : "list-disc",
                  "marker:text-brand",
                  className,
                )}
              >
                {block.items.map((item, ii) => (
                  <li key={ii}>{renderInline(item, `${key}-${ii}`)}</li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={key} className={cn("my-2 border-l-2 border-brand/50 pl-3 italic", className)}>
                {renderInline(block.text, key)}
              </blockquote>
            );
          case "hr":
            return <hr key={key} className="my-4 border-border" />;
          case "paragraph":
          default:
            return (
              <p
                key={key}
                className={cn("md-p", className)}
                style={block.align ? { textAlign: block.align } : undefined}
              >
                {renderInline(block.text, key)}
              </p>
            );
        }
      })}
    </>
  );
}
