import type {
  CertificationContent,
  EducationContent,
  GitHubMonth,
  JourneyContent,
  PostContent,
  ServiceContent,
} from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { MediaUploader } from "@/admin/MediaUploader";
import { Button, Field, ItemHeader, Panel, TagInput, TextArea, TextInput, Toggle, moveItem } from "@/admin/ui";
import { RichTextArea } from "@/admin/RichTextArea";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function MetaSection() {
  const { draft: m, set, save, saving, dirty, reset, error, issues } = useSectionDraft("meta");
  return (
    <Panel title="Site metadata (SEO)">
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      <Field label="Site title">
        <TextInput value={m.siteTitle} onChange={(e) => set((d) => ({ ...d, siteTitle: e.target.value }))} />
      </Field>
      <Field label="Meta description">
        <TextArea
          value={m.siteDescription}
          onChange={(e) => set((d) => ({ ...d, siteDescription: e.target.value }))}
        />
      </Field>
      <Field label="Keywords" hint="Type a keyword, then press Enter or comma">
        <TagInput
          value={m.keywords}
          onChange={(keywords) => set((d) => ({ ...d, keywords }))}
          placeholder="aws, devops, linux"
        />
      </Field>
      <Field
        label="Share preview image (Open Graph)"
        hint="Shown when the link is shared on WhatsApp, X, LinkedIn — use a 1200×630 image."
      >
        <MediaUploader value={m.ogImage ?? ""} onChange={(url) => set((d) => ({ ...d, ogImage: url }))} />
      </Field>
      <Field label="Favicon" hint="Browser tab & bookmark icon — upload a square image or paste a URL.">
        <MediaUploader
          value={m.favicon ?? ""}
          onChange={(url) => set((d) => ({ ...d, favicon: url }))}
          placeholder="/favicon.svg or /api/media/…"
        />
      </Field>
    </Panel>
  );
}

export function ContactSection() {
  const { draft: c, set, save, saving, dirty, reset, error, issues } = useSectionDraft("contact");
  return (
    <Panel title="Contact section">
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      <Field label="Heading">
        <TextInput value={c.heading} onChange={(e) => set((d) => ({ ...d, heading: e.target.value }))} />
      </Field>
      <Field label="Blurb">
        <RichTextArea
          rows={3}
          value={c.blurb}
          onChange={(v) => set((d) => ({ ...d, blurb: v }))}
        />
      </Field>
      <Field label="Public contact email" hint="Optional display email">
        <TextInput value={c.email} onChange={(e) => set((d) => ({ ...d, email: e.target.value }))} />
      </Field>
    </Panel>
  );
}

export function PostsSection() {
  const { draft: posts, set, save, saving, dirty, reset, error, issues } = useSectionDraft("posts");
  const patch = (i: number, p: Partial<PostContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <Panel
      title="Blog posts"
      actions={
        <Button
          variant="ghost"
          onClick={() =>
            set((prev) => [
              ...prev,
              {
                id: `post-${Date.now().toString(36)}`,
                title: "",
                excerpt: "",
                date: "",
                tags: [],
                featured: false,
              },
            ])
          }
        >
          add post
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      {posts.length === 0 ? (
        <p className="font-mono text-xs text-muted-foreground">
          no posts yet — add one to publish it to /blogs
        </p>
      ) : null}
      {posts.map((post, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
          <ItemHeader
            index={i}
            title={post.title || "post"}
            canUp={i > 0}
            canDown={i < posts.length - 1}
            onUp={() => set((prev) => moveItem(prev, i, i - 1))}
            onDown={() => set((prev) => moveItem(prev, i, i + 1))}
            onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
          />
          <div className="space-y-3 p-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Title">
                <TextInput
                  value={post.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    const keepId = post.id === slugify(post.title);
                    patch(i, keepId ? { title, id: slugify(title) || post.id } : { title });
                  }}
                />
              </Field>
              <Field label="Slug / id" hint="Used in the /blogs/:slug URL">
                <TextInput value={post.id} onChange={(e) => patch(i, { id: e.target.value })} />
              </Field>
              <Field label="Date" hint="Free text, e.g. 2026-01-15">
                <TextInput value={post.date} onChange={(e) => patch(i, { date: e.target.value })} />
              </Field>
              <Field label="Category" hint="Optional, e.g. AWS">
                <TextInput
                  value={post.category ?? ""}
                  onChange={(e) => patch(i, { category: e.target.value })}
                />
              </Field>
              <Field label="Tags" hint="Type a tag, then press Enter or comma">
                <TagInput
                  value={post.tags ?? []}
                  onChange={(tags) => patch(i, { tags })}
                  placeholder="aws, docker"
                />
              </Field>
              <Field label="Reading time" hint="Minutes — optional override">
                <TextInput
                  type="number"
                  min={1}
                  max={120}
                  value={post.readingMinutes ?? ""}
                  onChange={(e) =>
                    patch(i, {
                      readingMinutes: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
              </Field>
              <Field label="External link" hint="Optional — for posts hosted elsewhere">
                <TextInput value={post.url ?? ""} onChange={(e) => patch(i, { url: e.target.value })} />
              </Field>
            </div>
            <Field label="Excerpt">
              <RichTextArea
                inlineOnly
                rows={2}
                value={post.excerpt}
                onChange={(v) => patch(i, { excerpt: v })}
              />
            </Field>
            <Field
              label="Body"
              hint="Markdown — headings, lists, code fences, links, bold/italic/underline"
            >
              <RichTextArea
                rows={12}
                value={post.body ?? ""}
                onChange={(v) => patch(i, { body: v })}
              />
            </Field>
            <Field label="Cover image">
              <MediaUploader value={post.cover ?? ""} onChange={(url) => patch(i, { cover: url })} />
            </Field>
            <Toggle
              checked={Boolean(post.featured)}
              onChange={(v) => patch(i, { featured: v })}
              label="feature on blog index"
            />
          </div>
        </div>
      ))}
    </Panel>
  );
}

export function EducationSection() {
  const { draft: items, set, save, saving, dirty, reset, error, issues } = useSectionDraft("education");
  const patch = (i: number, p: Partial<EducationContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <Panel
      title="Education"
      actions={
        <Button variant="ghost" onClick={() => set((prev) => [...prev, { institution: "", detail: "", years: "" }])}>
          add entry
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      {items.map((e, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
          <ItemHeader
            index={i}
            title={e.institution || "education"}
            canUp={i > 0}
            canDown={i < items.length - 1}
            onUp={() => set((prev) => moveItem(prev, i, i - 1))}
            onDown={() => set((prev) => moveItem(prev, i, i + 1))}
            onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
          />
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-3">
            <Field label="Institution" className="sm:col-span-3">
              <TextInput value={e.institution} onChange={(ev) => patch(i, { institution: ev.target.value })} />
            </Field>
            <Field label="Detail">
              <TextInput value={e.detail} onChange={(ev) => patch(i, { detail: ev.target.value })} />
            </Field>
            <Field label="Years">
              <TextInput value={e.years} onChange={(ev) => patch(i, { years: ev.target.value })} />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}

export function JourneySection() {
  const { draft: items, set, save, saving, dirty, reset, error, issues } = useSectionDraft("journey");
  const patch = (i: number, p: Partial<JourneyContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <Panel
      title="Journey timeline"
      actions={
        <Button
          variant="ghost"
          onClick={() => set((prev) => [...prev, { year: "", suffix: "", description: "" }])}
        >
          add entry
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      {items.map((j, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
          <ItemHeader
            index={i}
            title={j.year || "milestone"}
            canUp={i > 0}
            canDown={i < items.length - 1}
            onUp={() => set((prev) => moveItem(prev, i, i - 1))}
            onDown={() => set((prev) => moveItem(prev, i, i + 1))}
            onRemove={() => set((prev) => prev.filter((_, k) => k !== i))}
          />
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2">
            <Field label="Year">
              <TextInput value={j.year} onChange={(e) => patch(i, { year: e.target.value })} />
            </Field>
            <Field label="Suffix" hint="Optional, e.g. · BCA">
              <TextInput value={j.suffix ?? ""} onChange={(e) => patch(i, { suffix: e.target.value })} />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <RichTextArea
                inlineOnly
                rows={3}
                value={j.description}
                onChange={(v) => patch(i, { description: v })}
              />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}

export function ServicesSection() {
  const { draft: items, set, save, saving, dirty, reset, error, issues } = useSectionDraft("services");
  const patch = (i: number, p: Partial<ServiceContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <Panel
      title="Services — what I do"
      actions={
        <Button
          variant="ghost"
          onClick={() => set((prev) => [...prev, { title: "", description: "", points: [] }])}
        >
          add service
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      <p className="text-xs text-muted-foreground">
        Each card's icon is chosen automatically from its title and description.
      </p>
      {items.map((s, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
          <ItemHeader
            index={i}
            title={s.title || "service"}
            canUp={i > 0}
            canDown={i < items.length - 1}
            onUp={() => set((prev) => moveItem(prev, i, i - 1))}
            onDown={() => set((prev) => moveItem(prev, i, i + 1))}
            onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
          />
          <div className="space-y-3 p-3">
            <Field label="Title">
              <TextInput value={s.title} onChange={(e) => patch(i, { title: e.target.value })} />
            </Field>
            <Field label="Description">
              <RichTextArea
                inlineOnly
                rows={3}
                value={s.description}
                onChange={(v) => patch(i, { description: v })}
              />
            </Field>
            <Field label="Bullet points" hint="One per line — optional">
              <RichTextArea
                inlineOnly
                rows={3}
                value={(s.points ?? []).join("\n")}
                onChange={(v) => patch(i, { points: v.split("\n") })}
              />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}

export function CertificationsSection() {
  const { draft: items, set, save, saving, dirty, reset, error, issues } = useSectionDraft("certifications");
  const patch = (i: number, p: Partial<CertificationContent>) =>
    set((prev) => prev.map((x, j) => (j === i ? { ...x, ...p } : x)));
  return (
    <Panel
      title="Certifications"
      actions={
        <Button variant="ghost" onClick={() => set((prev) => [...prev, { name: "", issuer: "", year: "" }])}>
          add certification
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      <p className="text-xs text-muted-foreground">
        Shown in the About section. Leave empty to hide it entirely.
      </p>
      {items.map((c, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
          <ItemHeader
            index={i}
            title={c.name || "certification"}
            canUp={i > 0}
            canDown={i < items.length - 1}
            onUp={() => set((prev) => moveItem(prev, i, i - 1))}
            onDown={() => set((prev) => moveItem(prev, i, i + 1))}
            onRemove={() => set((prev) => prev.filter((_, j) => j !== i))}
          />
          <div className="space-y-3 p-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field label="Name" className="sm:col-span-2">
                <TextInput value={c.name} onChange={(e) => patch(i, { name: e.target.value })} />
              </Field>
              <Field label="Year">
                <TextInput value={c.year} onChange={(e) => patch(i, { year: e.target.value })} />
              </Field>
              <Field label="Issuer">
                <TextInput value={c.issuer} onChange={(e) => patch(i, { issuer: e.target.value })} />
              </Field>
              <Field label="Credential URL" hint="Optional" className="sm:col-span-2">
                <TextInput value={c.url ?? ""} onChange={(e) => patch(i, { url: e.target.value })} />
              </Field>
            </div>
            <Field label="Badge image" hint="Optional — overrides the default award icon">
              <MediaUploader value={c.image ?? ""} onChange={(url) => patch(i, { image: url })} />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}

export function GitHubCommitsSection() {
  const { draft: gh, set, save, saving, dirty, reset, error, issues } = useSectionDraft("github");
  const patchMonth = (i: number, p: Partial<GitHubMonth>) =>
    set((prev) => ({ ...prev, months: prev.months.map((m, j) => (j === i ? { ...m, ...p } : m)) }));
  return (
    <Panel
      title="GitHub commits"
      actions={
        <Button
          variant="ghost"
          onClick={() => set((prev) => ({ ...prev, months: [...prev.months, { label: "", value: 0 }] }))}
        >
          add month
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} issues={issues} />
      <p className="text-xs text-muted-foreground">
        Shown in the About section. Leave the months list empty to keep the real
        numbers fetched from GitHub at build time — add a month to override them.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="GitHub username">
          <TextInput value={gh.user} onChange={(e) => set((d) => ({ ...d, user: e.target.value }))} />
        </Field>
        <Field label="Total commits" hint="Headline number — 0 uses the sum of the months">
          <TextInput
            type="number"
            min={0}
            value={gh.total}
            onChange={(e) => set((d) => ({ ...d, total: Number(e.target.value) || 0 }))}
          />
        </Field>
      </div>
      {gh.months.map((m, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background">
          <ItemHeader
            index={i}
            title={m.label || "month"}
            canUp={i > 0}
            canDown={i < gh.months.length - 1}
            onUp={() => set((prev) => ({ ...prev, months: moveItem(prev.months, i, i - 1) }))}
            onDown={() => set((prev) => ({ ...prev, months: moveItem(prev.months, i, i + 1) }))}
            onRemove={() => set((prev) => ({ ...prev, months: prev.months.filter((_, j) => j !== i) }))}
          />
          <div className="grid grid-cols-2 gap-3 p-3">
            <Field label="Month label">
              <TextInput value={m.label} onChange={(e) => patchMonth(i, { label: e.target.value })} />
            </Field>
            <Field label="Commits">
              <TextInput
                type="number"
                min={0}
                value={m.value}
                onChange={(e) => patchMonth(i, { value: Number(e.target.value) || 0 })}
              />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}
