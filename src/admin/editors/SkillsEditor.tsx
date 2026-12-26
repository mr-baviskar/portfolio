import { Trash2 } from "lucide-react";
import type { SkillCategoryContent } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SKILL_ICON_NAMES } from "@/components/ui/skillIcons";
import { SaveBar } from "@/admin/SaveBar";
import { Button, Field, IconButton, ItemHeader, Panel, Select, TextInput, moveItem } from "@/admin/ui";

export function SkillsEditor() {
  const { draft: categories, set, save, saving, dirty, reset, error, issues } = useSectionDraft("skills");

  const patchCategory = (i: number, p: Partial<SkillCategoryContent>) =>
    set((prev) => prev.map((c, j) => (j === i ? { ...c, ...p } : c)));

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />

      <div className="space-y-4">
        {categories.map((cat, i) => (
          <Panel key={i} title="" className="overflow-hidden" flush>
            <ItemHeader
              index={i}
              title={cat.label || "category"}
              canUp={i > 0}
              canDown={i < categories.length - 1}
              onUp={() => set((prev) => moveItem(prev, i, i - 1))}
              onDown={() => set((prev) => moveItem(prev, i, i + 1))}
              onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
            />
            <div className="space-y-5 p-5">
            <Field label="Category label">
              <TextInput value={cat.label} onChange={(e) => patchCategory(i, { label: e.target.value })} />
            </Field>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="mono-label text-muted-foreground">skills</p>
                <Button
                  variant="ghost"
                  onClick={() =>
                    patchCategory(i, { items: [...cat.items, { name: "", icon: "Terminal" }] })
                  }
                >
                  add skill
                </Button>
              </div>
              {cat.items.map((item, si) => (
                <div key={si} className="flex items-end gap-2">
                  <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <Field label="Name">
                      <TextInput
                        value={item.name}
                        onChange={(e) =>
                          patchCategory(i, {
                            items: cat.items.map((x, k) => (k === si ? { ...x, name: e.target.value } : x)),
                          })
                        }
                      />
                    </Field>
                    <Field label="Icon">
                      <Select
                        value={item.icon}
                        onChange={(e) =>
                          patchCategory(i, {
                            items: cat.items.map((x, k) => (k === si ? { ...x, icon: e.target.value } : x)),
                          })
                        }
                      >
                        {SKILL_ICON_NAMES.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                  <IconButton
                    aria-label="Remove skill"
                    title="Remove skill"
                    className="shrink-0 hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => patchCategory(i, { items: cat.items.filter((_, k) => k !== si) })}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </IconButton>
                </div>
              ))}
            </div>
            </div>
          </Panel>
        ))}

        <div className="flex justify-center pt-1">
          <Button variant="ghost" onClick={() => set((prev) => [...prev, { label: "", items: [] }])}>
            {categories.length === 0 ? "add first category" : "add category"}
          </Button>
        </div>
      </div>
    </div>
  );
}
