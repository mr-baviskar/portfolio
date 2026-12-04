import type { SkillCategoryContent } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SKILL_ICON_NAMES } from "@/components/ui/skillIcons";
import { SaveBar } from "@/admin/SaveBar";
import { Button, Field, ItemHeader, Panel, Select, TextInput, moveItem } from "@/admin/ui";

export function SkillsEditor() {
  const { draft: categories, set, save, saving, dirty, reset, error } = useSectionDraft("skills");

  const patchCategory = (i: number, p: Partial<SkillCategoryContent>) =>
    set((prev) => prev.map((c, j) => (j === i ? { ...c, ...p } : c)));

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />

      <div className="space-y-4">
        {categories.map((cat, i) => (
          <Panel
            key={i}
            title=""
            className="overflow-hidden"
            actions={
              <Button variant="ghost" onClick={() => set((prev) => [...prev, { label: "", items: [] }])}>
                add category
              </Button>
            }
          >
            <ItemHeader
              index={i}
              title={cat.label || "category"}
              canUp={i > 0}
              canDown={i < categories.length - 1}
              onUp={() => set((prev) => moveItem(prev, i, i - 1))}
              onDown={() => set((prev) => moveItem(prev, i, i + 1))}
              onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
            />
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
                  <Field label="Name" className="flex-1">
                    <TextInput
                      value={item.name}
                      onChange={(e) =>
                        patchCategory(i, {
                          items: cat.items.map((x, k) => (k === si ? { ...x, name: e.target.value } : x)),
                        })
                      }
                    />
                  </Field>
                  <Field label="Icon" className="w-44 shrink-0">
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
                  <Button
                    variant="danger"
                    aria-label="Remove skill"
                    onClick={() => patchCategory(i, { items: cat.items.filter((_, k) => k !== si) })}
                  >
                    ✕
                  </Button>
                </div>
              ))}
            </div>
          </Panel>
        ))}

        {categories.length === 0 ? (
          <Button variant="ghost" onClick={() => set(() => [{ label: "", items: [] }])}>
            add first category
          </Button>
        ) : null}
      </div>
    </div>
  );
}
