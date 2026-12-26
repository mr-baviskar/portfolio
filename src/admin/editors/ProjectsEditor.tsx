import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { GalleryItem, ProjectContent, ProjectAnimation, ProjectTheme } from "@/content/types";
import { PROJECT_ANIMATIONS, PROJECT_THEMES } from "@/content/types";
import {
  PROJECT_ANIMATION_LABELS,
  PROJECT_THEME_PRESETS,
} from "@/components/project/ProjectBackground";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { MediaUploader } from "@/admin/MediaUploader";
import {
  Button,
  Field,
  IconButton,
  ItemHeader,
  Panel,
  Select,
  TagInput,
  TextInput,
  Toggle,
  moveItem,
} from "@/admin/ui";
import { RichTextArea } from "@/admin/RichTextArea";

function slugify(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProjectsEditor() {
  const { draft: projects, set, save, saving, dirty, reset, error, issues } = useSectionDraft("projects");

  const patch = (i: number, p: Partial<ProjectContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />

      <div className="space-y-4">
        {projects.map((p, i) => (
          <Panel key={i} title="" className="overflow-hidden" flush>
            <ItemHeader
              index={i}
              title={p.title || "project"}
              canUp={i > 0}
              canDown={i < projects.length - 1}
              onUp={() => set((prev) => moveItem(prev, i, i - 1))}
              onDown={() => set((prev) => moveItem(prev, i, i + 1))}
              onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
            />
            <div className="space-y-5 p-5">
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
                <RichTextArea
                  inlineOnly
                  rows={2}
                  value={p.description}
                  onChange={(v) => patch(i, { description: v })}
                />
              </Field>
              <Field label="Full description" className="sm:col-span-2">
                <RichTextArea
                  rows={4}
                  value={p.longDescription}
                  onChange={(v) => patch(i, { longDescription: v })}
                />
              </Field>
              <Field label="Tags" hint="Type a tag, then press Enter or comma">
                <TagInput
                  value={p.tags}
                  onChange={(tags) => patch(i, { tags })}
                  placeholder="aws, docker, ci-cd"
                />
              </Field>
              <Field label="Detail tags" hint="Optional — shown on the project page">
                <TagInput
                  value={p.detailTags ?? []}
                  onChange={(tags) => patch(i, { detailTags: tags })}
                  placeholder="cloud, monitoring"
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
              <Field
                label="Detail animation"
                hint="Background animation on this project's page. Auto = picked by position."
              >
                <Select
                  value={p.animation ?? ""}
                  onChange={(e) =>
                    patch(i, {
                      animation: (e.target.value || undefined) as ProjectAnimation | undefined,
                    })
                  }
                >
                  <option value="">Auto (by position)</option>
                  {PROJECT_ANIMATIONS.map((a) => (
                    <option key={a} value={a}>
                      {PROJECT_ANIMATION_LABELS[a]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Detail theme"
                hint="Accent colour used on this project's page. Auto = picked by position."
              >
                <Select
                  value={p.theme ?? ""}
                  onChange={(e) =>
                    patch(i, { theme: (e.target.value || undefined) as ProjectTheme | undefined })
                  }
                >
                  <option value="">Auto (by position)</option>
                  {PROJECT_THEMES.map((t) => (
                    <option key={t} value={t}>
                      {PROJECT_THEME_PRESETS[t].label}
                    </option>
                  ))}
                </Select>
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
                <RichTextArea
                  rows={3}
                  value={p.problem ?? ""}
                  onChange={(v) => patch(i, { problem: v })}
                />
              </Field>
              <Field label="Solution" hint="Optional — detail page section">
                <RichTextArea
                  rows={3}
                  value={p.solution ?? ""}
                  onChange={(v) => patch(i, { solution: v })}
                />
              </Field>
            </div>
            <Field label="Architecture" hint="Optional — markdown/text, shown on the detail page">
              <RichTextArea
                rows={5}
                value={p.architecture ?? ""}
                onChange={(v) => patch(i, { architecture: v })}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Features" hint="One per line">
                <RichTextArea
                  inlineOnly
                  rows={4}
                  value={(p.features ?? []).join("\n")}
                  onChange={(v) =>
                    patch(i, { features: v.split("\n").map((s) => s.trim()).filter(Boolean) })
                  }
                />
              </Field>
              <Field label="Future improvements" hint="One per line">
                <RichTextArea
                  inlineOnly
                  rows={4}
                  value={(p.futureImprovements ?? []).join("\n")}
                  onChange={(v) =>
                    patch(i, {
                      futureImprovements: v.split("\n").map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </Field>
            </div>

            <Field
              label="Gallery screenshots"
              hint="Each shot can carry its own title, description and tags — shown when a visitor opens it."
            >
              <div className="space-y-3">
                {(p.screenshots ?? []).map((shot, si) => {
                  const patchShot = (updates: Partial<GalleryItem>) =>
                    patch(i, {
                      screenshots: (p.screenshots ?? []).map((s, sj) =>
                        sj === si ? { ...s, ...updates } : s,
                      ),
                    });
                  return (
                    <div key={si} className="rounded-xl border border-border bg-background/60 p-3">
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          <MediaUploader value={shot.src} onChange={(url) => patchShot({ src: url })} />
                        </div>
                        <div className="flex shrink-0 flex-col gap-1">
                          <IconButton
                            aria-label="Move screenshot up"
                            title="Move up"
                            disabled={si === 0}
                            onClick={() =>
                              patch(i, { screenshots: moveItem(p.screenshots ?? [], si, si - 1) })
                            }
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </IconButton>
                          <IconButton
                            aria-label="Move screenshot down"
                            title="Move down"
                            disabled={si === (p.screenshots ?? []).length - 1}
                            onClick={() =>
                              patch(i, { screenshots: moveItem(p.screenshots ?? [], si, si + 1) })
                            }
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </IconButton>
                          <IconButton
                            aria-label="Remove screenshot"
                            title="Remove screenshot"
                            className="hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive"
                            onClick={() =>
                              patch(i, {
                                screenshots: (p.screenshots ?? []).filter((_, sj) => sj !== si),
                              })
                            }
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </IconButton>
                        </div>
                      </div>

                      <div className="mt-3 space-y-3">
                        <div>
                          <span className="mono-label mb-2 block text-muted-foreground">Title</span>
                          <TextInput
                            value={shot.title ?? ""}
                            placeholder="e.g. Deployment dashboard"
                            onChange={(e) => patchShot({ title: e.target.value })}
                          />
                        </div>
                        <div>
                          <span className="mono-label mb-2 block text-muted-foreground">
                            Description
                          </span>
                          <RichTextArea
                            inlineOnly
                            rows={3}
                            value={shot.description ?? ""}
                            onChange={(v) => patchShot({ description: v })}
                          />
                        </div>
                        <div>
                          <span className="mono-label mb-2 block text-muted-foreground">Tags</span>
                          <TagInput
                            value={shot.tags ?? []}
                            onChange={(tags) => patchShot({ tags })}
                            placeholder="dashboard, logs"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
                <Button
                  variant="ghost"
                  onClick={() => patch(i, { screenshots: [...(p.screenshots ?? []), { src: "" }] })}
                >
                  add screenshot
                </Button>
              </div>
            </Field>
            </div>
          </Panel>
        ))}

        <div className="flex justify-center pt-1">
          <Button variant="ghost" onClick={() => set((prev) => [...prev, newProject()])}>
            {projects.length === 0 ? "add first project" : "add project"}
          </Button>
        </div>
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
