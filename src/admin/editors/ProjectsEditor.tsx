import type { ProjectContent } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { MediaUploader } from "@/admin/MediaUploader";
import { Button, Field, ItemHeader, Panel, TextArea, TextInput, moveItem } from "@/admin/ui";

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function csv(list?: string[]) {
  return (list ?? []).join(", ");
}

function parseCsv(value: string) {
  return value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function ProjectsEditor() {
  const { draft: projects, set, save, saving, dirty, reset, error } = useSectionDraft("projects");

  const patch = (i: number, p: Partial<ProjectContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />

      <div className="space-y-4">
        {projects.map((p, i) => (
          <Panel
            key={i}
            title=""
            className="overflow-hidden"
            actions={
              <Button variant="ghost" onClick={() => set((prev) => [...prev, newProject()])}>
                add project
              </Button>
            }
          >
            <ItemHeader
              index={i}
              title={p.title || "project"}
              canUp={i > 0}
              canDown={i < projects.length - 1}
              onUp={() => set((prev) => moveItem(prev, i, i - 1))}
              onDown={() => set((prev) => moveItem(prev, i, i + 1))}
              onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Title">
                <TextInput
                  value={p.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    // Keep the id in sync only while it still matches the old title.
                    const keepId = p.id === slugify(p.title);
                    patch(i, keepId ? { title, id: slugify(title) || p.id } : { title });
                  }}
                />
              </Field>
              <Field label="ID / anchor" hint="Used for links and anchors">
                <TextInput value={p.id} onChange={(e) => patch(i, { id: e.target.value })} />
              </Field>
              <Field label="Short description" className="sm:col-span-2">
                <TextInput value={p.description} onChange={(e) => patch(i, { description: e.target.value })} />
              </Field>
              <Field label="Full description" className="sm:col-span-2">
                <TextArea
                  value={p.longDescription}
                  onChange={(e) => patch(i, { longDescription: e.target.value })}
                />
              </Field>
              <Field label="Tags" hint="Comma separated">
                <TextInput value={csv(p.tags)} onChange={(e) => patch(i, { tags: parseCsv(e.target.value) })} />
              </Field>
              <Field label="Detail tags" hint="Optional, comma separated">
                <TextInput
                  value={csv(p.detailTags)}
                  onChange={(e) => patch(i, { detailTags: parseCsv(e.target.value) })}
                />
              </Field>
              <Field label="GitHub URL">
                <TextInput value={p.github ?? ""} onChange={(e) => patch(i, { github: e.target.value })} />
              </Field>
              <Field label="Live demo URL">
                <TextInput value={p.live ?? ""} onChange={(e) => patch(i, { live: e.target.value })} />
              </Field>
            </div>
            <Field label="Screenshot">
              <MediaUploader value={p.imageSrc} onChange={(url) => patch(i, { imageSrc: url })} />
            </Field>
          </Panel>
        ))}

        {projects.length === 0 ? (
          <Button variant="ghost" onClick={() => set(() => [newProject()])}>
            add first project
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function newProject(): ProjectContent {
  return {
    id: `project-${Date.now().toString(36)}`,
    title: "",
    description: "",
    longDescription: "",
    imageSrc: "",
    tags: [],
  };
}
