import type { EducationContent, JourneyContent, PostContent } from "@/content/types";
import { useSectionDraft } from "@/admin/useSectionDraft";
import { SaveBar } from "@/admin/SaveBar";
import { Button, Field, ItemHeader, Panel, TextArea, TextInput, moveItem } from "@/admin/ui";

function MetaSection() {
  const { draft: m, set, save, saving, dirty, reset, error } = useSectionDraft("meta");
  return (
    <Panel title="Site metadata (SEO)">
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />
      <Field label="Site title">
        <TextInput value={m.siteTitle} onChange={(e) => set((d) => ({ ...d, siteTitle: e.target.value }))} />
      </Field>
      <Field label="Meta description">
        <TextArea
          value={m.siteDescription}
          onChange={(e) => set((d) => ({ ...d, siteDescription: e.target.value }))}
        />
      </Field>
      <Field label="Keywords" hint="Comma separated">
        <TextInput
          value={m.keywords.join(", ")}
          onChange={(e) =>
            set((d) => ({
              ...d,
              keywords: e.target.value
                .split(",")
                .map((k) => k.trim())
                .filter(Boolean),
            }))
          }
        />
      </Field>
      <Field label="Open Graph image URL" hint="Optional — absolute URL recommended">
        <TextInput value={m.ogImage ?? ""} onChange={(e) => set((d) => ({ ...d, ogImage: e.target.value }))} />
      </Field>
    </Panel>
  );
}

function ContactSection() {
  const { draft: c, set, save, saving, dirty, reset, error } = useSectionDraft("contact");
  return (
    <Panel title="Contact section">
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />
      <Field label="Heading">
        <TextInput value={c.heading} onChange={(e) => set((d) => ({ ...d, heading: e.target.value }))} />
      </Field>
      <Field label="Blurb">
        <TextArea value={c.blurb} onChange={(e) => set((d) => ({ ...d, blurb: e.target.value }))} />
      </Field>
      <Field label="Public contact email" hint="Optional display email">
        <TextInput value={c.email} onChange={(e) => set((d) => ({ ...d, email: e.target.value }))} />
      </Field>
    </Panel>
  );
}

function FooterSection() {
  const { draft: f, set, save, saving, dirty, reset, error } = useSectionDraft("footer");
  return (
    <Panel title="Footer">
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />
      <Field label="Footer note">
        <TextInput value={f.note} onChange={(e) => set((d) => ({ ...d, note: e.target.value }))} />
      </Field>
    </Panel>
  );
}

function PostsSection() {
  const { draft: posts, set, save, saving, dirty, reset, error } = useSectionDraft("posts");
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
              { id: `post-${Date.now().toString(36)}`, title: "", excerpt: "", date: "" },
            ])
          }
        >
          add post
        </Button>
      }
    >
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />
      {posts.length === 0 ? (
        <p className="font-mono text-xs text-muted-foreground">no posts yet</p>
      ) : null}
      {posts.map((post, i) => (
        <div key={i} className="rounded-[calc(var(--radius)-2px)] border border-border bg-background p-3">
          <div className="mb-3 flex justify-end">
            <Button variant="danger" onClick={() => set((prev) => prev.filter((_, j) => j !== i))}>
              remove
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Title">
              <TextInput value={post.title} onChange={(e) => patch(i, { title: e.target.value })} />
            </Field>
            <Field label="Date" hint="Free text, e.g. 2026-01-15">
              <TextInput value={post.date} onChange={(e) => patch(i, { date: e.target.value })} />
            </Field>
            <Field label="Link URL" className="sm:col-span-2">
              <TextInput value={post.url ?? ""} onChange={(e) => patch(i, { url: e.target.value })} />
            </Field>
            <Field label="Excerpt" className="sm:col-span-2">
              <TextArea value={post.excerpt} onChange={(e) => patch(i, { excerpt: e.target.value })} />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}

function EducationSection() {
  const { draft: items, set, save, saving, dirty, reset, error } = useSectionDraft("education");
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
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />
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

function JourneySection() {
  const { draft: items, set, save, saving, dirty, reset, error } = useSectionDraft("journey");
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
      <SaveBar sticky={false} dirty={dirty} saving={saving} onSave={save} onReset={reset} error={error} />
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
              <TextArea value={j.description} onChange={(e) => patch(i, { description: e.target.value })} />
            </Field>
          </div>
        </div>
      ))}
    </Panel>
  );
}

export function ContentEditor() {
  return (
    <div className="space-y-4">
      <MetaSection />
      <ContactSection />
      <FooterSection />
      <PostsSection />
      <EducationSection />
      <JourneySection />
    </div>
  );
}
