import { useRef, useState } from "react";
import { FileText, Upload } from "lucide-react";
import { toast } from "sonner";
import { ApiError, fileToBase64 } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { Button, TextInput } from "@/admin/ui";

/** URL field plus an upload button; uploaded files become /api/media/<id>. */
export function MediaUploader({
  value,
  onChange,
  buttonLabel = "Upload",
  kind = "image",
  placeholder = "/image.png or /api/media/…",
}: {
  value: string;
  onChange: (url: string) => void;
  buttonLabel?: string;
  /** "file" accepts PDFs too and previews them as a document chip. */
  kind?: "image" | "file";
  placeholder?: string;
}) {
  const { uploadMedia } = useContent();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const dataBase64 = await fileToBase64(file);
      const res = await uploadMedia({ filename: file.name, mime: file.type || "application/octet-stream", dataBase64 });
      onChange(res.url);
      toast.success("Uploaded");
    } catch (err) {
      toast.error(err instanceof ApiError ? `Upload failed: ${err.message}` : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  // PDFs (and any file-kind value we can't render) show a document chip instead
  // of a broken <img>.
  const showAsFile = kind === "file" && value !== "";

  return (
    <div className="flex items-center gap-3">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded border border-border bg-secondary">
        {showAsFile ? (
          <FileText className="h-5 w-5 text-muted-foreground" aria-hidden />
        ) : value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <TextInput value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
          >
            view
          </a>
        ) : null}
        <Button variant="ghost" onClick={() => inputRef.current?.click()} disabled={busy} className="shrink-0">
          <Upload className="h-3.5 w-3.5" />
          {busy ? "…" : buttonLabel}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept={
            kind === "file"
              ? "image/png,image/jpeg,image/webp,image/gif,application/pdf"
              : "image/png,image/jpeg,image/webp,image/gif"
          }
          className="hidden"
          onChange={onFile}
        />
      </div>
    </div>
  );
}
