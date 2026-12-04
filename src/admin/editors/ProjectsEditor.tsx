import type { ProjectContent } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { MediaUploader } from "@/admin/MediaUploader";
import { Button, Field, ItemHeader, Panel, TextArea, TextInput, Toggle, moveItem } from "@/admin/ui";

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
              <Field label="Category" hint="Groups the project on the listing filter">
                <TextInput
                  value={p.category ?? ""}
                  onChange={(e) => patch(i, { category: e.target.value })}
                />
              </Field>
              <Field label="Year" hint="Optional, shown on the detail hero">
                <TextInput value={p.year ?? ""} onChange={(e) => patch(i, { year: e.target.value })} />
              </Field>
              <Field label="Role" hint="Optional, e.g. Solo · Infrastructure">
                <TextInput value={p.role ?? ""} onChange={(e) => patch(i, { role: e.target.value })} />
              </Field>
              <div className="flex items-end pb-2">
                <Toggle
                  checked={Boolean(p.featured)}
                  onChange={(v) => patch(i, { featured: v })}
                  label="feature this project"
                />
              </div>
            </div>
            <Field label="Screenshot (cover)">
              <MediaUploader value={p.imageSrc} onChange={(url) => patch(i, { imageSrc: url })} />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Problem" hint="Optional — detail page section">
                <TextArea value={p.problem ?? ""} onChange={(e) => patch(i, { problem: e.target.value })} />
              </Field>
              <Field label="Solution" hint="Optional — detail page section">
                <TextArea value={p.solution ?? ""} onChange={(e) => patch(i, { solution: e.target.value })} />
              </Field>
            </div>
            <Field label="Architecture" hint="Optional — markdown/text, shown on the detail page">
              <TextArea
                value={p.architecture ?? ""}
                onChange={(e) => patch(i, { architecture: e.target.value })}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Features" hint="One per line">
                <TextArea
                  value={(p.features ?? []).join("\n")}
                  onChange={(e) =>
                    patch(i, { features: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })
                  }
                />
              </Field>
              <Field label="Future improvements" hint="One per line">
                <TextArea
                  value={(p.futureImprovements ?? []).join("\n")}
                  onChange={(e) =>
                    patch(i, {
                      futureImprovements: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </Field>
            </div>

            <Field label="Gallery screenshots" hint="Additional images for the detail page">
              <div className="space-y-2">
                {(p.screenshots ?? []).map((shot, si) => (
                  <div key={si} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <MediaUploader
                        value={shot}
                        onChange={(url) =>
                          patch(i, {
                            screenshots: (p.screenshots ?? []).map((s, sj) => (sj === si ? url : s)),
                          })
                        }
                      />
                    </div>
                    <Button
                      variant="danger"
                      aria-label="Remove screenshot"
                      onClick={() =>
                        patch(i, { screenshots: (p.screenshots ?? []).filter((_, sj) => sj !== si) })
                      }
                    >
                      ✕
                    </Button>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  onClick={() => patch(i, { screenshots: [...(p.screenshots ?? []), ""] })}
                >
                  add screenshot
                </Button>
              </div>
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
