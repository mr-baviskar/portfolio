import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderKanban,
  Github,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Milestone,
  Palette,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  User,
  Wifi,
  WifiOff,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useContent } from "@/content/ContentProvider";
import { cn } from "@/lib/utils";
import { Login } from "@/admin/Login";
import { Button, ConfirmDialog, IconButton } from "@/admin/ui";
import { DirtyProvider, useAdminDirty } from "@/admin/dirty";
import type { ContentKey } from "@/content/types";
import { ProfileEditor } from "@/admin/editors/ProfileEditor";
import { ExperienceEditor } from "@/admin/editors/ExperienceEditor";
import { ProjectsEditor } from "@/admin/editors/ProjectsEditor";
import { SkillsEditor } from "@/admin/editors/SkillsEditor";
import { SettingsEditor } from "@/admin/editors/SettingsEditor";
import { ManageContent } from "@/admin/ManageContent";
import {
  CertificationsSection,
  ContactSection,
  EducationSection,
  GitHubCommitsSection,
  JourneySection,
  MetaSection,
  PostsSection,
  ServicesSection,
} from "@/admin/editors/ContentEditor";

/**
 * Admin sections, grouped so the sidebar reads as a designed navigation
 * rather than one long list. Every section is a single, focused screen — no
 * mega-page to scroll — and `keys` maps a tab to the content section it owns
 * so unsaved edits can be flagged.
 */
interface NavItem {
  id: string;
  label: string;
  blurb: string;
  icon: LucideIcon;
  keys: ContentKey[];
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const OVERVIEW: NavItem = {
  id: "overview",
  label: "Overview",
  blurb: "A snapshot of your site and quick shortcuts",
  icon: LayoutDashboard,
  keys: [],
};

const GROUPS: NavGroup[] = [
  {
    group: "Content",
    items: [
      {
        id: "profile",
        label: "Profile",
        blurb: "Identity, media, bio and social links",
        icon: User,
        keys: ["profile"],
      },
      {
        id: "experience",
        label: "Experience",
        blurb: "Companies, roles and highlights",
        icon: Briefcase,
        keys: ["experience"],
      },
      {
        id: "projects",
        label: "Projects",
        blurb: "Case studies, gallery and links",
        icon: FolderKanban,
        keys: ["projects"],
      },
      {
        id: "skills",
        label: "Skills",
        blurb: "Toolchain categories and icons",
        icon: Sparkles,
        keys: ["skills"],
      },
      {
        id: "services",
        label: "Services",
        blurb: "What-you-do cards on the homepage",
        icon: Wrench,
        keys: ["services"],
      },
    ],
  },
  {
    group: "Blog",
    items: [
      {
        id: "posts",
        label: "Blog posts",
        blurb: "Write and publish articles to /blogs",
        icon: FileText,
        keys: ["posts"],
      },
    ],
  },
  {
    group: "About page",
    items: [
      {
        id: "education",
        label: "Education",
        blurb: "Schools and qualifications",
        icon: GraduationCap,
        keys: ["education"],
      },
      {
        id: "certifications",
        label: "Certifications",
        blurb: "Credentials and badges",
        icon: Award,
        keys: ["certifications"],
      },
      {
        id: "journey",
        label: "Journey",
        blurb: "Career timeline milestones",
        icon: Milestone,
        keys: ["journey"],
      },
      {
        id: "github",
        label: "GitHub activity",
        blurb: "Contribution chart override",
        icon: Github,
        keys: ["github"],
      },
    ],
  },
  {
    group: "Site",
    items: [
      {
        id: "manage",
        label: "Manage content",
        blurb: "Delete projects, posts and more — from the database too",
        icon: Trash2,
        keys: [],
      },
      {
        id: "settings",
        label: "Theme & Layout",
        blurb: "Accent colour, section order and typography",
        icon: Palette,
        keys: ["settings"],
      },
      {
        id: "meta",
        label: "SEO & Sharing",
        blurb: "Site title, description and share image",
        icon: Search,
        keys: ["meta"],
      },
      {
        id: "contact",
        label: "Contact",
        blurb: "Contact section heading and email",
        icon: Mail,
        keys: ["contact"],
      },
    ],
  },
];

const FLAT: NavItem[] = [OVERVIEW, ...GROUPS.flatMap((g) => g.items)];

export function AdminPage() {
  const { isOwner, loading } = useContent();

  if (loading && !isOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2 bg-background font-mono text-xs text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> checking session…
      </div>
    );
  }

  if (!isOwner) return <Login />;

  return (
    <DirtyProvider>
      <Dashboard />
    </DirtyProvider>
  );
}

function Dashboard() {
  const { content, offline, logout, refresh } = useContent();
  const { dirtyKeys } = useAdminDirty();
  const [tab, setTab] = useState("overview");
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const initial = (content.profile.wordmark || content.profile.name || "Y").charAt(0).toUpperCase();
  const current = FLAT.find((item) => item.id === tab) ?? OVERVIEW;
  const currentGroup = GROUPS.find((g) => g.items.some((i) => i.id === tab))?.group;
  const unsavedCount = dirtyKeys.size;

  const isNavDirty = (item: NavItem) => item.keys.some((k) => dirtyKeys.has(k));

  // Live section search — filters the grouped navigation so any screen is a
  // couple of keystrokes away, without digging through the sidebar.
  const q = query.trim().toLowerCase();
  const matches = (item: NavItem) =>
    !q ||
    item.label.toLowerCase().includes(q) ||
    item.blurb.toLowerCase().includes(q) ||
    item.id.includes(q);
  const visibleGroups = useMemo(
    () =>
      GROUPS.map((g) => ({ ...g, items: g.items.filter(matches) })).filter((g) => g.items.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [q],
  );
  const showOverview = matches(OVERVIEW);
  const noResults = !showOverview && visibleGroups.length === 0;

  // Discard nothing silently: switching tabs with unsaved edits asks first.
  const selectTab = (id: string) => {
    setTab(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const go = (id: string) => {
    if (id === tab) {
      setMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (unsavedCount > 0) {
      setPendingTab(id);
      return;
    }
    selectTab(id);
  };

  // Guard against accidentally closing the tab with unsaved work.
  useEffect(() => {
    if (unsavedCount === 0) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [unsavedCount]);

  const onRefresh = async () => {
    try {
      await refresh();
      toast.success("Reloaded from server");
    } catch {
      toast.error("Reload failed");
    }
  };

  const doLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out");
    } catch {
      toast.error("Sign out failed");
    } finally {
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      {/* Soft ambient wash behind the dashboard chrome. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(70%_100%_at_50%_0%,hsl(var(--foreground)/0.06),transparent_70%)]" />
      </div>

      <div className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => go("overview")}
            className="flex min-w-0 items-center gap-2.5 rounded-xl text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15"
            aria-label="Go to overview"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card font-grotesk text-sm font-bold text-brand">
              {initial}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-grotesk text-sm font-bold tracking-tight text-foreground">
                admin<span className="text-brand">.</span>
              </span>
              <span className="mono-label flex items-center gap-1.5 text-muted-foreground">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    offline ? "bg-destructive" : "bg-brand animate-pulse-ring",
                  )}
                />
                {offline ? "offline" : "owner session"}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            {unsavedCount > 0 ? (
              <span
                className="hidden items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-amber-500 sm:inline-flex"
                role="status"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse-ring" />
                {unsavedCount} unsaved
              </span>
            ) : null}
            <Link to="/" target="_blank" rel="noopener noreferrer" aria-label="View public site">
              <Button variant="ghost" size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">view site</span>
              </Button>
            </Link>
            <IconButton onClick={onRefresh} aria-label="Reload from server" title="Reload from server">
              <RefreshCw className="h-4 w-4" />
            </IconButton>
            <Button variant="danger" size="sm" onClick={() => setLogoutOpen(true)}>
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">sign out</span>
            </Button>
          </div>
        </header>

        {/* Mobile & tablet: a compact section switcher with the full grouped menu. */}
        <nav aria-label="Admin sections" className="border-t border-border/60 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left sm:px-6 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-brand">
                {(() => {
                  const Icon = current.icon;
                  return <Icon className="h-3.5 w-3.5" />;
                })()}
              </span>
              <span className="min-w-0">
                <span className="mono-label block text-muted-foreground/70">{currentGroup ?? "admin"}</span>
                <span className="block truncate font-grotesk text-sm font-semibold text-foreground">
                  {current.label}
                </span>
              </span>
            </span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                menuOpen && "rotate-180",
              )}
            />
          </button>

          {menuOpen ? (
            <div className="max-h-[70vh] overflow-y-auto border-t border-border/60 px-4 pb-4 pt-3 sm:px-6">
              <SectionSearch value={query} onChange={setQuery} />
              <MobileNav
                groups={visibleGroups}
                showOverview={showOverview}
                noResults={noResults}
                tab={tab}
                isNavDirty={isNavDirty}
                onSelect={go}
              />
            </div>
          ) : null}
        </nav>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
        <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block">
            <div className="space-y-4 lg:sticky lg:top-20">
              <SectionSearch value={query} onChange={setQuery} />

              <nav aria-label="Admin sections" className="max-h-[calc(100vh-12rem)] space-y-5 overflow-y-auto pr-1">
                {showOverview ? (
                  <SidebarButton
                    item={OVERVIEW}
                    active={tab === OVERVIEW.id}
                    dirty={false}
                    onClick={() => go(OVERVIEW.id)}
                  />
                ) : null}

                {visibleGroups.map((group) => (
                  <div key={group.group}>
                    <p className="mono-label mb-2 px-3 text-muted-foreground/60">{group.group}</p>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item.id}>
                          <SidebarButton
                            item={item}
                            active={tab === item.id}
                            dirty={isNavDirty(item)}
                            onClick={() => go(item.id)}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                {noResults ? (
                  <p className="px-3 py-2 font-mono text-xs text-muted-foreground">
                    no sections match “{query}”
                  </p>
                ) : null}
              </nav>

              {/* Session / API status card */}
              <div className="rounded-xl border border-border bg-card/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="mono-label text-muted-foreground">api status</span>
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full",
                      offline ? "text-destructive" : "text-brand",
                    )}
                  >
                    {offline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {offline
                    ? "Unreachable — changes can't be saved right now."
                    : "Connected — changes save instantly."}
                </p>
              </div>
            </div>
          </aside>

          {/* Main column */}
          <main className="min-w-0">
            <div className="mb-5">
              <p className="mono-label text-muted-foreground">
                admin<span className="text-brand"> / </span>
                {currentGroup ? `${currentGroup.toLowerCase()} / ` : ""}
                {current.label}
              </p>
              <h1 className="mt-1 font-grotesk text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                {current.label}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{current.blurb}</p>
            </div>

            {offline ? (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" aria-hidden />
                <span>
                  The API is unreachable, so changes cannot be saved. Check your database connection
                  and reload.
                </span>
              </div>
            ) : null}

            <SectionView tab={tab} onGo={go} />
          </main>
        </div>
      </div>

      <ConfirmDialog
        open={pendingTab !== null}
        tone="danger"
        title="Discard unsaved changes?"
        description={`You have unsaved edits in ${unsavedCount} section${unsavedCount === 1 ? "" : "s"}. Leaving now will discard them.`}
        confirmLabel="discard & leave"
        cancelLabel="stay"
        onConfirm={() => {
          if (pendingTab) selectTab(pendingTab);
          setPendingTab(null);
        }}
        onCancel={() => setPendingTab(null)}
      />

      <ConfirmDialog
        open={logoutOpen}
        tone="danger"
        busy={loggingOut}
        title="Sign out of the dashboard?"
        description={
          unsavedCount > 0
            ? `You have unsaved edits in ${unsavedCount} section${unsavedCount === 1 ? "" : "s"}. Signing out will discard them.`
            : "You'll need your password to sign back in."
        }
        confirmLabel="sign out"
        cancelLabel="cancel"
        onConfirm={doLogout}
        onCancel={() => setLogoutOpen(false)}
      />
    </div>
  );
}

/** Renders the focused editor for a navigation tab. */
function SectionView({ tab, onGo }: { tab: string; onGo: (id: string) => void }) {
  switch (tab) {
    case "profile":
      return <ProfileEditor />;
    case "experience":
      return <ExperienceEditor />;
    case "projects":
      return <ProjectsEditor />;
    case "skills":
      return <SkillsEditor />;
    case "services":
      return <ServicesSection />;
    case "posts":
      return <PostsSection />;
    case "education":
      return <EducationSection />;
    case "certifications":
      return <CertificationsSection />;
    case "journey":
      return <JourneySection />;
    case "github":
      return <GitHubCommitsSection />;
    case "settings":
      return <SettingsEditor />;
    case "meta":
      return <MetaSection />;
    case "contact":
      return <ContactSection />;
    case "manage":
      return <ManageContent />;
    default:
      return <Overview onGo={onGo} />;
  }
}

/** Filter field for the section navigation. */
function SectionSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search sections…"
        aria-label="Search admin sections"
        className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-sm text-foreground shadow-sm outline-none transition-all placeholder:text-muted-foreground/60 hover:border-foreground/25 focus:border-foreground/40 focus:ring-4 focus:ring-foreground/[0.06]"
      />
    </div>
  );
}

/** Grouped section list for the mobile switcher panel. */
function MobileNav({
  groups,
  showOverview,
  noResults,
  tab,
  isNavDirty,
  onSelect,
}: {
  groups: NavGroup[];
  showOverview: boolean;
  noResults: boolean;
  tab: string;
  isNavDirty: (item: NavItem) => boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="mt-3 space-y-4">
      {showOverview ? (
        <MobileNavButton
          item={OVERVIEW}
          active={tab === OVERVIEW.id}
          dirty={false}
          onSelect={onSelect}
        />
      ) : null}

      {groups.map((group) => (
        <div key={group.group}>
          <p className="mono-label mb-2 px-1 text-muted-foreground/60">{group.group}</p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {group.items.map((item) => (
              <MobileNavButton
                key={item.id}
                item={item}
                active={tab === item.id}
                dirty={isNavDirty(item)}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      ))}

      {noResults ? (
        <p className="px-1 py-1 font-mono text-xs text-muted-foreground">no sections match your search</p>
      ) : null}
    </div>
  );
}

function MobileNavButton({
  item,
  active,
  dirty,
  onSelect,
}: {
  item: NavItem;
  active: boolean;
  dirty: boolean;
  onSelect: (id: string) => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15",
        active
          ? "border-transparent bg-brand shadow-sm"
          : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-xs uppercase tracking-wider">{item.label}</span>
        <span
          className={cn(
            "mt-0.5 block truncate text-[0.7rem] normal-case tracking-normal",
            active ? "opacity-80" : "text-muted-foreground/70",
          )}
        >
          {item.blurb}
        </span>
      </span>
      {dirty ? (
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", active ? "bg-background" : "bg-amber-500")}
          aria-label="unsaved changes"
        />
      ) : null}
    </button>
  );
}

function SidebarButton({
  item,
  active,
  dirty,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  dirty: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15",
        active ? "bg-brand shadow-sm" : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="flex-1 font-mono text-xs uppercase tracking-wider">{item.label}</span>
      {dirty ? (
        <span
          className={cn("h-1.5 w-1.5 shrink-0 rounded-full", active ? "bg-background" : "bg-amber-500")}
          aria-label="unsaved changes"
        />
      ) : null}
    </button>
  );
}

function Overview({ onGo }: { onGo: (id: string) => void }) {
  const { content, offline } = useContent();

  const stats = useMemo(
    () => [
      { label: "Projects", value: content.projects.length, icon: FolderKanban, tab: "projects" },
      { label: "Blog posts", value: content.posts.length, icon: FileText, tab: "posts" },
      { label: "Companies", value: content.experience.length, icon: Briefcase, tab: "experience" },
      {
        label: "Skills",
        value: content.skills.reduce((n, c) => n + c.items.length, 0),
        icon: Sparkles,
        tab: "skills",
      },
      { label: "Certifications", value: content.certifications.length, icon: Award, tab: "certifications" },
      { label: "Education", value: content.education.length, icon: GraduationCap, tab: "education" },
    ],
    [content],
  );

  const shortcuts = useMemo(
    () => [
      { label: "Edit profile", description: "Name, photo and social links", tab: "profile" },
      { label: "Manage projects", description: "Add or reorder case studies", tab: "projects" },
      { label: "Write a post", description: "Publish to your blog", tab: "posts" },
      { label: "Theme & layout", description: "Accent colour and sections", tab: "settings" },
    ],
    [],
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const displayName = content.profile.name || content.profile.wordmark || "there";

  return (
    <div className="space-y-4">
      <section className="surface overflow-hidden">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <p className="mono-label text-muted-foreground">welcome back</p>
            <h2 className="mt-1 font-grotesk text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {greeting}, {displayName.split(" ")[0]}
              <span className="text-brand">.</span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Everything here publishes to your live site the moment you save.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-wider",
                offline
                  ? "border-destructive/40 bg-destructive/10 text-destructive"
                  : "border-border bg-card text-muted-foreground",
              )}
            >
              {offline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              {offline ? "offline" : "connected"}
            </span>
            <Link to="/" target="_blank" rel="noopener noreferrer">
              <Button size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                view site
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Content statistics" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {stats.map(({ label, value, icon: Icon, tab }) => (
          <button
            key={label}
            type="button"
            onClick={() => onGo(tab)}
            className="surface group flex flex-col gap-2 p-4 text-left transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors group-hover:text-brand">
              <Icon className="h-4 w-4" />
            </span>
            <span className="font-grotesk text-2xl font-black tracking-tight text-foreground">{value}</span>
            <span className="mono-label text-muted-foreground">{label}</span>
          </button>
        ))}
      </section>

      <section className="surface overflow-hidden">
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="flex items-center gap-2 font-grotesk text-base font-bold tracking-tight text-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
            Quick actions
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
          {shortcuts.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => onGo(s.tab)}
              className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:border-foreground/25 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-foreground/15"
            >
              <span className="min-w-0">
                <span className="block truncate font-mono text-xs uppercase tracking-wider text-foreground">
                  {s.label}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">{s.description}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
