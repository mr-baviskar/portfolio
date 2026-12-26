import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { Field, ItemHeader, Panel, Select, TextInput, Toggle, moveItem } from "@/admin/ui";

const PRESETS = [
  "153 58% 48%", // emerald (default)
  "199 89% 48%", // sky
  "258 80% 62%", // violet
  "38 92% 52%", // amber
  "340 75% 55%", // rose
  "180 70% 45%", // teal
];

function parseTriple(t: string): [number, number, number] {
  const m = t.match(/([\d.]+)\s+([\d.]+)%\s+([\d.]+)%/);
  if (!m) return [153, 58, 48];
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

function tripleToHex(t: string): string {
  const [h, sPct, lPct] = parseTriple(t);
  const s = sPct / 100;
  const l = lPct / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function hexToTriple(hex: string): string {
  const m = hex.replace("#", "");
  const r = parseInt(m.slice(0, 2), 16) / 255;
  const g = parseInt(m.slice(2, 4), 16) / 255;
  const b = parseInt(m.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
  }
  return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

export function SettingsEditor() {
  const { draft: s, set, save, saving, dirty, reset, error, issues } = useSectionDraft("settings");

  const patchSection = (i: number, p: Partial<(typeof s.sectionOrder)[number]>) =>
    set((d) => ({ ...d, sectionOrder: d.sectionOrder.map((x, j) => (j === i ? { ...x, ...p } : x)) }));

  const patchNav = (i: number, p: Partial<NonNullable<typeof s.navLinks>[number]>) =>
    set((d) => ({ ...d, navLinks: (d.navLinks ?? []).map((x, j) => (j === i ? { ...x, ...p } : x)) }));

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />

      <div className="space-y-4">
        <Panel title="Appearance">
          <Field label="Default theme" hint="Applied to first-time visitors who have no saved preference">
            <Select
              value={s.defaultTheme}
              onChange={(e) =>
                set((d) => ({ ...d, defaultTheme: e.target.value as "dark" | "light" | "system" }))
              }
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </Select>
          </Field>

          <Field label="Accent colour" hint="Drives buttons, links and the card hover glow">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="color"
                value={tripleToHex(s.accent)}
                onChange={(e) => set((d) => ({ ...d, accent: hexToTriple(e.target.value) }))}
                aria-label="Accent colour"
                className="h-10 w-14 cursor-pointer rounded border border-border bg-background"
              />
              <TextInput
                value={s.accent}
                onChange={(e) => set((d) => ({ ...d, accent: e.target.value }))}
                className="max-w-[200px] font-mono"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-label={`Use ${p}`}
                    onClick={() => set((d) => ({ ...d, accent: p }))}
                    className="h-7 w-7 rounded border border-border"
                    style={{ background: `hsl(${p})` }}
                  />
                ))}
              </div>
            </div>
          </Field>
        </Panel>

        <Panel title="Typography">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">Justify all paragraphs</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Stretches every body paragraph edge-to-edge site-wide. A per-paragraph
                alignment set in a text field overrides this.
              </p>
            </div>
            <Toggle
              checked={Boolean(s.justifyText)}
              onChange={(v) => set((d) => ({ ...d, justifyText: v }))}
              label={s.justifyText ? "on" : "off"}
            />
          </div>
        </Panel>

        <Panel title="Navigation" className="overflow-hidden">
          <p className="text-xs text-muted-foreground">
            Choose which pages show in the navbar. Turn a page off to hide its link —
            the page itself still works if someone opens its URL directly.
          </p>
          <div className="space-y-2">
            {(s.navLinks ?? []).map((link, i) => (
              <div
                key={`${link.href}-${i}`}
                className="flex items-center justify-between gap-4 rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{link.label || "Untitled"}</p>
                  <p className="truncate font-mono text-xs text-muted-foreground">{link.href}</p>
                </div>
                <Toggle
                  checked={link.visible}
                  onChange={(v) => patchNav(i, { visible: v })}
                  label={link.visible ? `${link.label} shown in navbar` : `${link.label} hidden from navbar`}
                />
              </div>
            ))}
            {(s.navLinks ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No pages to configure.</p>
            ) : null}
          </div>
        </Panel>

        <Panel title="Sections" className="overflow-hidden">
          <p className="text-xs text-muted-foreground">
            Toggle visibility and reorder the homepage sections.
          </p>
          <div className="space-y-2">
            {s.sectionOrder.map((sec, i) => (
              <div key={sec.id} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
                <ItemHeader
                  index={i}
                  title={sec.label}
                  canUp={i > 0}
                  canDown={i < s.sectionOrder.length - 1}
                  onUp={() => set((d) => ({ ...d, sectionOrder: moveItem(d.sectionOrder, i, i - 1) }))}
                  onDown={() => set((d) => ({ ...d, sectionOrder: moveItem(d.sectionOrder, i, i + 1) }))}
                  onRemove={() => set((d) => ({ ...d, sectionOrder: d.sectionOrder.filter((_, j) => j !== i) }))}
                />
                <div className="flex flex-wrap items-center gap-4 p-3">
                  <Field label="Label" className="min-w-[160px] flex-1">
                    <TextInput value={sec.label} onChange={(e) => patchSection(i, { label: e.target.value })} />
                  </Field>
                  <Toggle
                    checked={sec.visible}
                    onChange={(v) => patchSection(i, { visible: v })}
                    label={sec.visible ? "visible" : "hidden"}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
