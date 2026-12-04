import type { ExperienceContent, ExperiencePosition } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { Button, Field, ItemHeader, Panel, TextArea, TextInput, Toggle, moveItem } from "@/admin/ui";

const emptyPosition = (): ExperiencePosition => ({
  title: "",
  period: "",
  type: "Full-time",
  description: "",
  tags: [],
});

export function ExperienceEditor() {
  const { draft: companies, set, save, saving, dirty, reset, error } = useSectionDraft("experience");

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
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />

      <div className="space-y-4">
        {companies.map((c, i) => (
          <Panel
            key={i}
            title=""
            className="overflow-hidden"
            actions={
              <Button variant="ghost" onClick={() => set((prev) => [...prev, newCompany()])}>
                add company
              </Button>
            }
          >
            <ItemHeader
              index={i}
              title={c.company || "company"}
              canUp={i > 0}
              canDown={i < companies.length - 1}
              onUp={() => set((prev) => moveItem(prev, i, i - 1))}
              onDown={() => set((prev) => moveItem(prev, i, i + 1))}
              onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
            />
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
                    <Field label="Tags" hint="Comma separated">
                      <TextInput
                        value={(pos.tags ?? []).join(", ")}
                        onChange={(e) =>
                          patchPosition(i, pi, {
                            tags: e.target.value
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Description">
                      <TextArea
                        value={pos.description}
                        onChange={(e) => patchPosition(i, pi, { description: e.target.value })}
                      />
                    </Field>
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
          </Panel>
        ))}

        {companies.length === 0 ? (
          <Button variant="ghost" onClick={() => set(() => [newCompany()])}>
            add first company
          </Button>
        ) : null}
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
