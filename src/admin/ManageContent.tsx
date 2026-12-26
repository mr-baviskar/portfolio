import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/content/ContentProvider";
import { Button, ConfirmDialog, Panel } from "@/admin/ui";
import type { ContentKey, ContentMap } from "@/content/types";

/**
 * A single place to delete content. Unlike the per-section editors (which save
 * a whole section at once), every action here is applied immediately: the item
 * is dropped from its section array and the section is written back to the
 * database, so a deleted entry disappears from the public site — on every page
 * — and never returns on reload.
 */
interface ManagedItem {
  id: string;
  title: string;
  meta?: string;
}

interface ManagedGroup {
  key: ContentKey;
  label: string;
  items: ManagedItem[];
}

/** Flattens every array section into labelled rows the owner can delete. */
function buildGroups(content: ContentMap): ManagedGroup[] {
  return [
    {
      key: "projects",
      label: "Projects",
      items: content.projects.map((p, i) => ({
        id: p.id || `projects-${i}`,
        title: p.title || "Untitled project",
        meta: [p.category, p.year].filter(Boolean).join(" · ") || undefined,
      })),
    },
    {
      key: "posts",
      label: "Blog posts",
      items: content.posts.map((p, i) => ({
        id: p.id || `posts-${i}`,
        title: p.title || "Untitled post",
        meta: p.date || undefined,
      })),
    },
    {
      key: "experience",
      label: "Experience",
      items: content.experience.map((e, i) => ({
        id: e.id || `experience-${i}`,
        title: e.company || "Untitled company",
        meta: e.positions?.map((pos) => pos.title).filter(Boolean).join(", ") || undefined,
      })),
    },
    {
      key: "skills",
      label: "Skill groups",
      items: content.skills.map((s, i) => ({
        id: `skills-${i}`,
        title: s.label || "Untitled group",
        meta: `${s.items.length} item${s.items.length === 1 ? "" : "s"}`,
      })),
    },
    {
      key: "services",
      label: "Services",
      items: content.services.map((s, i) => ({
        id: `services-${i}`,
        title: s.title || "Untitled service",
        meta: s.description || undefined,
      })),
    },
    {
      key: "education",
      label: "Education",
      items: content.education.map((e, i) => ({
        id: `education-${i}`,
        title: e.institution || "Untitled institution",
        meta: e.years || undefined,
      })),
    },
    {
      key: "certifications",
      label: "Certifications",
      items: content.certifications.map((c, i) => ({
        id: `certifications-${i}`,
        title: c.name || "Untitled certification",
        meta: c.issuer || undefined,
      })),
    },
    {
      key: "journey",
      label: "Journey",
      items: content.journey.map((j, i) => ({
        id: `journey-${i}`,
        title: j.year || "Untitled milestone",
        meta: j.description || undefined,
      })),
    },
  ];
}

export function ManageContent() {
  const { content, saveSection } = useContent();
  const groups = useMemo(() => buildGroups(content), [content]);
  const [pending, setPending] = useState<{ key: ContentKey; index: number; title: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const confirmDelete = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      const current = content[pending.key] as unknown as unknown[];
      const next = current.filter((_, i) => i !== pending.index);
      await saveSection(pending.key, next as never);
      toast.success(`Removed “${pending.title}”`);
      setPending(null);
    } catch {
      toast.error("Could not delete — check the API connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const visible = groups.filter((g) => g.items.length > 0);

  return (
    <div className="space-y-4">
      <section className="surface overflow-hidden">
        <div className="flex flex-col gap-2 p-5 sm:p-6">
          <p className="mono-label text-muted-foreground">manage content</p>
          <h2 className="font-grotesk text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Delete what you no longer want<span className="text-brand">.</span>
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Every delete here is permanent — the item is removed from your portfolio
            <span className="font-medium text-foreground"> and </span>
            from the database at once, on every page. There is no undo.
          </p>
        </div>
      </section>

      {visible.length === 0 ? (
        <Panel title="Nothing to delete">
          <p className="text-sm text-muted-foreground">
            You have no projects, posts, experience, skills, services, education,
            certifications or journey entries yet.
          </p>
        </Panel>
      ) : null}

      {visible.map((group) => (
        <Panel key={group.key} title={`${group.label} · ${group.items.length}`}>
          <ul className="divide-y divide-border">
            {group.items.map((item, index) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border bg-card font-mono text-[0.65rem] font-semibold text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-grotesk text-sm font-semibold text-foreground">
                      {item.title}
                    </span>
                    {item.meta ? (
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                        {item.meta}
                      </span>
                    ) : null}
                  </span>
                </span>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setPending({ key: group.key, index, title: item.title })}
                  aria-label={`Delete ${item.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">delete</span>
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      ))}

      <ConfirmDialog
        open={pending !== null}
        tone="danger"
        busy={busy}
        title="Delete this item?"
        description={
          pending
            ? `“${pending.title}” will be removed from your portfolio and the database. This cannot be undone.`
            : undefined
        }
        confirmLabel="delete forever"
        cancelLabel="cancel"
        onConfirm={confirmDelete}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}
