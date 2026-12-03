import { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Loader2, LogOut, RefreshCw } from "lucide-react";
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
  { id: "profile", label: "Profile" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "settings", label: "Theme & Layout" },
  { id: "content", label: "Content" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function AdminPage() {
  const { isOwner, loading, offline, logout, refresh } = useContent();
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

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand animate-pulse-ring" />
            <span className="font-grotesk text-base font-bold tracking-tight text-foreground">
              admin<span className="text-brand">.</span>
            </span>
            <span className="mono-label hidden text-muted-foreground sm:inline">owner session</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost">
                <ExternalLink className="h-3.5 w-3.5" /> view site
              </Button>
            </Link>
            <Button variant="ghost" onClick={onRefresh} aria-label="Reload from server">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
            <Button variant="danger" onClick={onLogout}>
              <LogOut className="h-3.5 w-3.5" /> sign out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row">
        <nav className="lg:w-52 lg:shrink-0" aria-label="Admin sections">
          <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {TABS.map((t, i) => (
              <li key={t.id} className="shrink-0 lg:shrink">
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "flex w-full items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-left font-mono text-xs uppercase tracking-wider transition-colors",
                    tab === t.id
                      ? "bg-brand text-[hsl(var(--brand-foreground))]"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <span className={cn("tabular-nums", tab === t.id ? "opacity-80" : "opacity-50")}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 flex-1">
          {offline ? (
            <div className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
              The API is unreachable, so changes cannot be saved. Check your database connection and
              reload.
            </div>
          ) : null}

          {tab === "profile" ? <ProfileEditor /> : null}
          {tab === "experience" ? <ExperienceEditor /> : null}
          {tab === "projects" ? <ProjectsEditor /> : null}
          {tab === "skills" ? <SkillsEditor /> : null}
          {tab === "settings" ? <SettingsEditor /> : null}
          {tab === "content" ? <ContentEditor /> : null}
        </div>
      </div>
    </div>
  );
}
