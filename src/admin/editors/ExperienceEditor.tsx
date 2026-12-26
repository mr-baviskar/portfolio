import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { ExperienceContent, ExperiencePosition } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { RichTextArea } from "@/admin/RichTextArea";
import { MediaUploader } from "@/admin/MediaUploader";
import { Button, Field, IconButton, ItemHeader, Panel, TagInput, TextInput, Toggle, moveItem } from "@/admin/ui";

const emptyPosition = (): ExperiencePosition => ({
  title: "",
  period: "",
  type: "Full-time",
  description: "",
  responsibilities: [],
  tags: [],
});

export function ExperienceEditor() {
  const { draft: companies, set, save, saving, dirty, reset, error, issues } = useSectionDraft("experience");

  const patchCompany = (i: number, p: Partial<ExperienceContent>) =>
    set((prev) => prev.map((c, j) => (j === i ? { ...c, ...p } : c)));

  const patchPosition = (ci: number, pi: number, p: Partial<ExperiencePosition>) =>
    set((prev) =>
      prev.map((c, j) =>
        j === ci ? { ...c, positions: c.positions.map((x, k) => (k === pi ? { ...x, ...p } : x)) } : c,
      ),
    );

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />

      <div className="space-y-4">
        {companies.map((c, i) => (
          <Panel key={i} title="" className="overflow-hidden" flush>
            <ItemHeader
              index={i}
              title={c.company || "company"}
              canUp={i > 0}
              canDown={i < companies.length - 1}
              onUp={() => set((prev) => moveItem(prev, i, i - 1))}
              onDown={() => set((prev) => moveItem(prev, i, i + 1))}
              onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
            />
            <div className="space-y-5 p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Company">
                <TextInput value={c.company} onChange={(e) => patchCompany(i, { company: e.target.value })} />
              </Field>
              <Field label="Location">
                <TextInput value={c.location} onChange={(e) => patchCompany(i, { location: e.target.value })} />
              </Field>
              <Field label="Website" className="sm:col-span-2">
                <TextInput value={c.website ?? ""} onChange={(e) => patchCompany(i, { website: e.target.value })} />
              </Field>
              <Field
                label="Logo"
                hint="Square PNG/SVG looks best — falls back to the company initials"
                className="sm:col-span-2"
              >
                <MediaUploader value={c.logo ?? ""} onChange={(url) => patchCompany(i, { logo: url })} />
              </Field>
              <div className="sm:col-span-2">
                <Toggle
                  checked={!!c.current}
                  onChange={(v) => patchCompany(i, { current: v })}
                  label="current role"
                />
              </div>
            </div>

            <div className="mt-2 space-y-3">
              <div className="flex items-center justify-between">
                <p className="mono-label text-muted-foreground">positions</p>
                <Button
                  variant="ghost"
                  onClick={() => patchCompany(i, { positions: [...c.positions, emptyPosition()] })}
                >
                  add position
                </Button>
              </div>
              {c.positions.map((pos, pi) => (
                <div key={pi} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background p-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field label="Title">
                      <TextInput value={pos.title} onChange={(e) => patchPosition(i, pi, { title: e.target.value })} />
                    </Field>
                    <Field label="Period">
                      <TextInput value={pos.period} onChange={(e) => patchPosition(i, pi, { period: e.target.value })} />
                    </Field>
                    <Field label="Type">
                      <TextInput value={pos.type} onChange={(e) => patchPosition(i, pi, { type: e.target.value })} />
                    </Field>
                    <Field label="Tags" hint="Type a tag, then press Enter or comma">
                      <TagInput
                        value={pos.tags ?? []}
                        onChange={(tags) => patchPosition(i, pi, { tags })}
                        placeholder="aws, linux, docker"
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Description">
                      <RichTextArea
                        value={pos.description}
                        rows={3}
                        onChange={(v) => patchPosition(i, pi, { description: v })}
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <p className="mono-label text-muted-foreground">responsibilities</p>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          patchPosition(i, pi, {
                            responsibilities: [...(pos.responsibilities ?? []), ""],
                          })
                        }
                      >
                        add responsibility
                      </Button>
                    </div>
                    <div className="mt-2 space-y-2">
                      {(pos.responsibilities ?? []).map((item, ri) => {
                        const list = pos.responsibilities ?? [];
                        return (
                          <div key={ri} className="flex items-center gap-2">
                            <TextInput
                              value={item}
                              placeholder="e.g. Built CI/CD pipelines with GitHub Actions"
                              onChange={(e) =>
                                patchPosition(i, pi, {
                                  responsibilities: list.map((x, k) => (k === ri ? e.target.value : x)),
                                })
                              }
                            />
                            <div className="flex shrink-0 items-center gap-1">
                              <IconButton
                                aria-label="Move responsibility up"
                                title="Move up"
                                disabled={ri === 0}
                                onClick={() =>
                                  patchPosition(i, pi, {
                                    responsibilities: moveItem(list, ri, ri - 1),
                                  })
                                }
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </IconButton>
                              <IconButton
                                aria-label="Move responsibility down"
                                title="Move down"
                                disabled={ri === list.length - 1}
                                onClick={() =>
                                  patchPosition(i, pi, {
                                    responsibilities: moveItem(list, ri, ri + 1),
                                  })
                                }
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </IconButton>
                              <IconButton
                                aria-label="Remove responsibility"
                                title="Remove"
                                className="hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive"
                                onClick={() =>
                                  patchPosition(i, pi, {
                                    responsibilities: list.filter((_, k) => k !== ri),
                                  })
                                }
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </IconButton>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {c.positions.length > 1 ? (
                    <div className="mt-2 flex justify-end">
                      <Button
                        variant="danger"
                        onClick={() =>
                          patchCompany(i, { positions: c.positions.filter((_, k) => k !== pi) })
                        }
                      >
                        remove position
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            </div>
          </Panel>
        ))}

        <div className="flex justify-center pt-1">
          <Button variant="ghost" onClick={() => set((prev) => [...prev, newCompany()])}>
            {companies.length === 0 ? "add first company" : "add company"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function newCompany(): ExperienceContent {
  return {
    id: `company-${Date.now().toString(36)}`,
    company: "",
    location: "",
    current: false,
    positions: [emptyPosition()],
  };
}
