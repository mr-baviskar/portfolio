import { Trash2 } from "lucide-react";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { MediaUploader } from "@/admin/MediaUploader";
import { RichTextArea } from "@/admin/RichTextArea";
import { SOCIAL_PRESETS, socialIcon } from "@/components/ui/socialIcon";
import { Button, Field, IconButton, Panel, TextInput } from "@/admin/ui";
import type { SocialLink } from "@/content/types";

/**
 * Reusable editor for a list of social links. Used twice — for the hero links
 * and the independent footer links — so both get the same "add link"
 * affordance, one-click presets, per-row icon preview and inline validation.
 */
function LinkListEditor({
  links,
  onChange,
}: {
  links: SocialLink[];
  onChange: (updater: (prev: SocialLink[]) => SocialLink[]) => void;
}) {
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {SOCIAL_PRESETS.map(({ label, href, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => onChange((prev) => [...prev, { label, href }])}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {links.length === 0 ? (
        <p className="font-mono text-xs text-muted-foreground">no links yet</p>
      ) : null}

      {links.map((s, i) => {
        const Preview = socialIcon(s.href, s.label);
        return (
          <div
            key={i}
            className="rounded-[calc(var(--radius)-2px)] border border-border bg-background p-3"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground"
                  aria-hidden
                >
                  <Preview className="h-4 w-4" />
                </span>
                <span className="mono-label truncate text-muted-foreground">link {i + 1}</span>
              </span>
              <IconButton
                aria-label="Remove link"
                title="Remove link"
                className="shrink-0 hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onChange((prev) => prev.filter((_, j) => j !== i))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </IconButton>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <Field label="Text" hint="Shown on the right">
                <TextInput
                  value={s.label}
                  placeholder="e.g. @yourname"
                  onChange={(e) =>
                    onChange((prev) =>
                      prev.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)),
                    )
                  }
                />
              </Field>
              <Field label="URL" hint="Where the link opens">
                <TextInput
                  value={s.href}
                  placeholder="https://…"
                  onChange={(e) =>
                    onChange((prev) =>
                      prev.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)),
                    )
                  }
                />
              </Field>
            </div>
          </div>
        );
      })}
    </>
  );
}

export function ProfileEditor() {
  const { draft: p, set, save, saving, dirty, reset, error, issues } = useSectionDraft("profile");

  const setSocials = (updater: (prev: SocialLink[]) => SocialLink[]) =>
    set((d) => ({ ...d, socials: updater(d.socials) }));
  const setFooterSocials = (updater: (prev: SocialLink[]) => SocialLink[]) =>
    set((d) => ({ ...d, footerSocials: updater(d.footerSocials ?? []) }));

  return (
    <div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />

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
            label="Résumé image"
            hint="Shown inline on the /resume page — upload an image of your résumé (PNG/JPG)."
          >
            <MediaUploader
              kind="image"
              buttonLabel="Upload image"
              placeholder="/resume-preview.png or /api/media/…"
              value={p.resumeImage ?? ""}
              onChange={(url) => set((d) => ({ ...d, resumeImage: url }))}
            />
          </Field>
          <Field
            label="Résumé (PDF)"
            hint="Opened by the “open as pdf” and “download” buttons on /resume, and the hero “résumé” button."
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
              <div className="min-w-0 flex-1">
                <RichTextArea
                  value={para}
                  rows={3}
                  onChange={(v) =>
                    set((d) => ({ ...d, bio: d.bio.map((x, j) => (j === i ? v : x)) }))
                  }
                />
              </div>
              <IconButton
                aria-label="Remove paragraph"
                title="Remove paragraph"
                className="mt-1 shrink-0 hover:border-destructive/60 hover:bg-destructive/10 hover:text-destructive"
                onClick={() => set((d) => ({ ...d, bio: d.bio.filter((_, j) => j !== i) }))}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </IconButton>
            </div>
          ))}
        </Panel>

        <Panel
          title="Hero links"
          actions={
            <Button variant="ghost" onClick={() => setSocials((prev) => [...prev, { label: "", href: "" }])}>
              add link
            </Button>
          }
        >
          <p className="text-xs text-muted-foreground">
            Shown under the hero and in the ⌘K palette. Every row shows the{" "}
            <span className="text-foreground">platform name</span> on the left — detected from the URL
            — and your own <span className="text-foreground">text</span> on the right. Type the handle
            you want visitors to see (e.g. <span className="text-foreground">@yourname</span>), or
            leave it blank to fill it in from the URL.
          </p>
          <LinkListEditor links={p.socials} onChange={setSocials} />
        </Panel>

        <Panel
          title="Footer links"
          actions={
            <Button
              variant="ghost"
              onClick={() => setFooterSocials((prev) => [...prev, { label: "", href: "" }])}
            >
              add link
            </Button>
          }
        >
          <p className="text-xs text-muted-foreground">
            Shown in the closing contact / footer block. This list is{" "}
            <span className="text-foreground">independent of the hero links</span> — add whatever you
            want here. An empty footer falls back to the hero links.
          </p>
          <LinkListEditor links={p.footerSocials ?? []} onChange={setFooterSocials} />
        </Panel>
      </div>
    </div>
  );
}
