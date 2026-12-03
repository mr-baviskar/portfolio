import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/hooks/useTheme";
import { ContentProvider } from "@/content/ContentProvider";
import { FixedBackground } from "@/components/layout/FixedBackground";
import { Navbar } from "@/components/layout/Navbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { IntroLoader } from "@/components/layout/IntroLoader";
import { PwaManager } from "@/components/layout/PwaManager";
import { Home } from "@/pages/Home";

/**
 * Secondary routes (and the whole admin app) are code-split so the initial
 * public landing bundle stays small. Home is eager because it is the most
 * common entry point; everything else loads on navigation.
 */
const ProjectsPage = lazy(() =>
  import("@/pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })),
);
const BlogsPage = lazy(() =>
  import("@/pages/BlogsPage").then((m) => ({ default: m.BlogsPage })),
);
const ResumePage = lazy(() =>
  import("@/pages/ResumePage").then((m) => ({ default: m.ResumePage })),
);
const NotFound = lazy(() =>
  import("@/pages/NotFound").then((m) => ({ default: m.NotFound })),
);
const AdminPage = lazy(() =>
  import("@/admin/AdminPage").then((m) => ({ default: m.AdminPage })),
);

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <span className="mono-label animate-pulse text-muted-foreground">
        loading…
      </span>
    </div>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}

/** Public chrome: backdrop, nav, command palette, scroll handling. */
function PublicLayout() {
  return (
    <>
      <FixedBackground />
      <IntroLoader />
      <Navbar />
      <ScrollManager />
      <main className="relative z-10">
        <Outlet />
      </main>
      <CommandPalette />
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ContentProvider>
        <BrowserRouter>
          <PwaManager />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/admin" element={<AdminPage />} />
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/blogs" element={<BlogsPage />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
          <Toaster position="bottom-right" richColors closeButton />
        </BrowserRouter>
      </ContentProvider>
    </ThemeProvider>
  );
}
