import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { ApiError, fileToBase64 } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { Button, TextInput } from "@/admin/ui";

/** URL field plus an upload button; uploaded files become /api/media/<id>. */
export function MediaUploader({
  value,
  onChange,
  buttonLabel = "Upload",
}: {
  value: string;
  onChange: (url: string) => void;
  buttonLabel?: string;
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

  return (
    <div className="flex items-center gap-3">
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-border bg-secondary">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : null}
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <TextInput value={value} onChange={(e) => onChange(e.target.value)} placeholder="/image.png or /api/media/…" />
        <Button variant="ghost" onClick={() => inputRef.current?.click()} disabled={busy} className="shrink-0">
          <Upload className="h-3.5 w-3.5" />
          {busy ? "…" : buttonLabel}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
          className="hidden"
          onChange={onFile}
        />
      </div>
    </div>
  );
}
