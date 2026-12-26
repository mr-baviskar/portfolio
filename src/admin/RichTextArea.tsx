import { useRef, type ReactNode } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Strikethrough,
  Underline,
} from "lucide-react";
import { IconButton } from "@/admin/ui";

type Align = "left" | "center" | "right" | "justify";

function Tool({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <IconButton
      onClick={onClick}
      // Keep focus (and the text selection) in the textarea while a tool is used.
      onMouseDown={(e) => e.preventDefault()}
      aria-label={label}
      title={label}
      className="h-7 w-7"
    >
      {children}
    </IconButton>
  );
}

const Divider = () => <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />;

/**
 * A textarea with a lightweight Markdown formatting toolbar. Every button edits
 * the plain Markdown value (a safe subset rendered by `@/lib/markdown`), so no
 * HTML is stored and owner content stays safe.
 */
export function RichTextArea({
  value,
  onChange,
  rows = 4,
  placeholder,
  className,
  inlineOnly = false,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
  /** Hide block-level tools (headings, lists, quote, alignment). */
  inlineOnly?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const setCaret = (start: number, end: number) => {
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(start, end);
    });
  };

  /** Toggle an inline marker around the current selection. */
  const wrapInline = (marker: string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end);
    const wrappedInside =
      selected.length >= marker.length * 2 &&
      selected.startsWith(marker) &&
      selected.endsWith(marker);
    const wrappedOutside =
      value.slice(Math.max(0, start - marker.length), start) === marker &&
      value.slice(end, end + marker.length) === marker;

    if (wrappedInside) {
      const inner = selected.slice(marker.length, -marker.length);
      onChange(value.slice(0, start) + inner + value.slice(end));
      setCaret(start, start + inner.length);
      return;
    }
    if (wrappedOutside) {
      onChange(
        value.slice(0, start - marker.length) + selected + value.slice(end + marker.length),
      );
      setCaret(start - marker.length, end - marker.length);
      return;
    }
    const text = selected || "text";
    onChange(value.slice(0, start) + marker + text + marker + value.slice(end));
    setCaret(start + marker.length, start + marker.length + text.length);
  };

  /** Map every line touched by the selection through `fn`. */
  const transformLines = (fn: (line: string) => string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
    const lineEndIdx = value.indexOf("\n", end);
    const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
    const block = value.slice(lineStart, lineEnd);
    const next = block.split("\n").map(fn).join("\n");
    if (next === block) return;
    onChange(value.slice(0, lineStart) + next + value.slice(lineEnd));
    setCaret(lineStart, lineStart + next.length);
  };

  const togglePrefix = (prefix: string) =>
    transformLines((line) => (line.startsWith(prefix) ? line.slice(prefix.length) : prefix + line));

  const toggleHeading = () =>
    transformLines((line) => {
      const stripped = line.replace(/^#{1,6}\s+/, "");
      return line.startsWith("## ") ? stripped : `## ${stripped}`;
    });

  const setAlign = (align: Align) =>
    transformLines((line) => {
      const stripped = line.replace(/^:::(left|center|right|justify)\s+/, "");
      if (align === "left") return stripped;
      return line.startsWith(`:::${align} `) ? stripped : `:::${align} ${stripped}`;
    });

  const insertLink = () => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || "link text";
    const url = "https://";
    onChange(value.slice(0, start) + `[${selected}](${url})` + value.slice(end));
    const urlStart = start + selected.length + 3;
    setCaret(urlStart, urlStart + url.length);
  };

  return (
    <div
      className={`overflow-hidden rounded-xl border border-border bg-background shadow-sm transition-all focus-within:border-foreground/40 focus-within:ring-4 focus-within:ring-foreground/[0.06] ${className ?? ""}`}
    >
      <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-secondary/40 px-1.5 py-1">
        <Tool label="Bold" onClick={() => wrapInline("**")}>
          <Bold className="h-3.5 w-3.5" />
        </Tool>
        <Tool label="Italic" onClick={() => wrapInline("*")}>
          <Italic className="h-3.5 w-3.5" />
        </Tool>
        <Tool label="Underline" onClick={() => wrapInline("++")}>
          <Underline className="h-3.5 w-3.5" />
        </Tool>
        <Tool label="Strikethrough" onClick={() => wrapInline("~~")}>
          <Strikethrough className="h-3.5 w-3.5" />
        </Tool>
        <Tool label="Inline code" onClick={() => wrapInline("`")}>
          <Code className="h-3.5 w-3.5" />
        </Tool>
        <Tool label="Insert link" onClick={insertLink}>
          <Link2 className="h-3.5 w-3.5" />
        </Tool>

        {inlineOnly ? null : (
          <>
            <Divider />
            <Tool label="Heading" onClick={toggleHeading}>
              <Heading2 className="h-3.5 w-3.5" />
            </Tool>
            <Tool label="Bullet list" onClick={() => togglePrefix("- ")}>
              <List className="h-3.5 w-3.5" />
            </Tool>
            <Tool label="Numbered list" onClick={() => togglePrefix("1. ")}>
              <ListOrdered className="h-3.5 w-3.5" />
            </Tool>
            <Tool label="Quote" onClick={() => togglePrefix("> ")}>
              <Quote className="h-3.5 w-3.5" />
            </Tool>
            <Divider />
            <Tool label="Align left" onClick={() => setAlign("left")}>
              <AlignLeft className="h-3.5 w-3.5" />
            </Tool>
            <Tool label="Align center" onClick={() => setAlign("center")}>
              <AlignCenter className="h-3.5 w-3.5" />
            </Tool>
            <Tool label="Align right" onClick={() => setAlign("right")}>
              <AlignRight className="h-3.5 w-3.5" />
            </Tool>
            <Tool label="Justify" onClick={() => setAlign("justify")}>
              <AlignJustify className="h-3.5 w-3.5" />
            </Tool>
          </>
        )}
      </div>

      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        spellCheck
        className="block w-full resize-y bg-transparent px-3.5 py-2.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/60"
      />
    </div>
  );
}
