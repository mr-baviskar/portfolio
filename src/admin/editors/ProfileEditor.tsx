import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { MediaUploader } from "@/admin/MediaUploader";
import { SOCIAL_PRESETS, socialIcon } from "@/components/ui/socialIcon";
import { Button, Field, Panel, TextArea, TextInput } from "@/admin/ui";

export function ProfileEditor() {
  const { draft: p, set, save, saving, dirty, reset, error } = useSectionDraft("profile");

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />

      <div className="space-y-4">
        <Panel title="Identity">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <TextInput value={p.name} onChange={(e) => set((d) => ({ ...d, name: e.target.value }))} />
            </Field>
            <Field label="Wordmark" hint="Short label shown in the navbar">
              <TextInput value={p.wordmark} onChange={(e) => set((d) => ({ ...d, wordmark: e.target.value }))} />
            </Field>
            <Field label="Professional title">
              <TextInput value={p.roles} onChange={(e) => set((d) => ({ ...d, roles: e.target.value }))} />
            </Field>
            <Field label="Location">
              <TextInput value={p.location} onChange={(e) => set((d) => ({ ...d, location: e.target.value }))} />
            </Field>
            <Field label="Contact email">
              <TextInput
                type="email"
                value={p.email}
                onChange={(e) => set((d) => ({ ...d, email: e.target.value }))}
              />
            </Field>
            <Field label="Tagline — line 1">
              <TextInput
                value={p.taglineLine1}
                onChange={(e) => set((d) => ({ ...d, taglineLine1: e.target.value }))}
              />
            </Field>
            <Field label="Tagline — line 2">
              <TextInput
                value={p.taglineLine2}
                onChange={(e) => set((d) => ({ ...d, taglineLine2: e.target.value }))}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Media">
          <Field label="Profile image">
            <MediaUploader value={p.avatar} onChange={(url) => set((d) => ({ ...d, avatar: url }))} />
          </Field>
          <Field
            label="Résumé (PDF)"
            hint="Upload a replacement PDF or paste a link — used by the hero “résumé” button and the /resume page."
          >
            <MediaUploader
              kind="file"
              buttonLabel="Upload PDF"
              placeholder="/Yash-Baviskar-Resume.pdf or /api/media/…"
              value={p.resumePath}
              onChange={(url) => set((d) => ({ ...d, resumePath: url }))}
            />
          </Field>
        </Panel>

        <Panel
          title="Bio"
          actions={
            <Button variant="ghost" onClick={() => set((d) => ({ ...d, bio: [...d.bio, ""] }))}>
              add paragraph
            </Button>
          }
        >
          {p.bio.length === 0 ? (
            <p className="font-mono text-xs text-muted-foreground">no paragraphs yet</p>
          ) : null}
          {p.bio.map((para, i) => (
            <div key={i} className="flex items-start gap-2">
              <TextArea
                value={para}
                onChange={(e) =>
                  set((d) => ({ ...d, bio: d.bio.map((x, j) => (j === i ? e.target.value : x)) }))
                }
              />
              <Button
                variant="danger"
                aria-label="Remove paragraph"
                onClick={() => set((d) => ({ ...d, bio: d.bio.filter((_, j) => j !== i) }))}
              >
                ✕
              </Button>
            </div>
          ))}
        </Panel>

        <Panel
          title="Social links"
          actions={
            <Button
              variant="ghost"
              onClick={() => set((d) => ({ ...d, socials: [...d.socials, { label: "", href: "" }] }))}
            >
              add link
            </Button>
          }
        >
          <p className="text-xs text-muted-foreground">
            The icon is picked automatically from the link — GitHub, LinkedIn, X, Instagram, Telegram,
            Discord, WhatsApp, YouTube, Stack Overflow, Medium, npm and many more. Just add the platform
            and its URL.
          </p>

          <div className="flex flex-wrap gap-1.5">
            {SOCIAL_PRESETS.map(({ label, href, icon: Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => set((d) => ({ ...d, socials: [...d.socials, { label, href }] }))}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:border-brand hover:text-brand"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {p.socials.map((s, i) => {
            const Preview = socialIcon(s.href, s.label);
            return (
              <div key={i} className="flex items-end gap-2">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground"
                  aria-hidden
                >
                  <Preview className="h-4 w-4" />
                </span>
                <Field label="Label" className="w-32 shrink-0">
                  <TextInput
                    value={s.label}
                    onChange={(e) =>
                      set((d) => ({
                        ...d,
                        socials: d.socials.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                      }))
                    }
                  />
                </Field>
                <Field label="URL" className="flex-1">
                  <TextInput
                    value={s.href}
                    onChange={(e) =>
                      set((d) => ({
                        ...d,
                        socials: d.socials.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)),
                      }))
                    }
                  />
                </Field>
                <Button
                  variant="danger"
                  aria-label="Remove link"
                  onClick={() => set((d) => ({ ...d, socials: d.socials.filter((_, j) => j !== i) }))}
                >
                  ✕
                </Button>
              </div>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}
