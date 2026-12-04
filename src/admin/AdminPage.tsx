import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  Loader2,
  LogOut,
  Palette,
  RefreshCw,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { Login } from "@/admin/Login";
import { Button } from "@/admin/ui";
import { ProfileEditor } from "@/admin/editors/ProfileEditor";
import { ExperienceEditor } from "@/admin/editors/ExperienceEditor";
import { ProjectsEditor } from "@/admin/editors/ProjectsEditor";
import { SkillsEditor } from "@/admin/editors/SkillsEditor";
import { SettingsEditor } from "@/admin/editors/SettingsEditor";
import { ContentEditor } from "@/admin/editors/ContentEditor";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "settings", label: "Theme & Layout", icon: Palette },
  { id: "content", label: "Content", icon: FileText },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminPage() {
  const { isOwner, loading, offline, logout, refresh, content } = useContent();
  const [tab, setTab] = useState<TabId>("profile");

  if (loading && !isOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-background font-mono text-xs text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> checking session…
      </div>
    );
  }

  if (!isOwner) return <Login />;

  const onLogout = async () => {
    try {
      await logout();
      toast.success("Signed out");
    } catch {
      toast.error("Sign out failed");
    }
  };

  const onRefresh = async () => {
    try {
      await refresh();
      toast.success("Reloaded from server");
    } catch {
      toast.error("Reload failed");
    }
  };

  const initial = (content.profile.wordmark || content.profile.name || "Y").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card font-grotesk text-sm font-bold text-brand">
              {initial}
            </span>
            <div className="leading-tight">
              <p className="font-grotesk text-sm font-bold tracking-tight text-foreground">
                admin<span className="text-brand">.</span>
              </p>
              <p className="mono-label flex items-center gap-1.5 text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-brand animate-pulse-ring" />
                owner session
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost">
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">view site</span>
              </Button>
            </Link>
            <Button variant="ghost" onClick={onRefresh} aria-label="Reload from server">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
            <Button variant="danger" onClick={onLogout}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <nav aria-label="Admin sections" className="surface p-2 lg:sticky lg:top-20">
            <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <li key={t.id} className="shrink-0 lg:shrink">
                    <button
                      type="button"
                      onClick={() => setTab(t.id)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex w-full items-center gap-2.5 whitespace-nowrap rounded-full px-3.5 py-2.5 text-left font-mono text-xs uppercase tracking-wider transition-colors",
                        active
                          ? "bg-brand"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {t.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          {offline ? (
            <div className="mb-4 rounded-[var(--radius)] border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
              The API is unreachable, so changes cannot be saved. Check your database connection and
              reload.
            </div>
          ) : null}

          <div className="rounded-[var(--radius)] border border-border bg-card/40 p-4 sm:p-5">
            {tab === "profile" ? <ProfileEditor /> : null}
            {tab === "experience" ? <ExperienceEditor /> : null}
            {tab === "projects" ? <ProjectsEditor /> : null}
            {tab === "skills" ? <SkillsEditor /> : null}
            {tab === "settings" ? <SettingsEditor /> : null}
            {tab === "content" ? <ContentEditor /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
