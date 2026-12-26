import { lazy, Suspense, useEffect, useRef } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/hooks/useTheme";
import { ContentProvider } from "@/content/ContentProvider";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { ContourBackground } from "@/components/layout/ContourBackground";
import { Navbar } from "@/components/layout/Navbar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { BackToTop } from "@/components/layout/BackToTop";
import { GlowTracker } from "@/components/layout/GlowTracker";
import { Home } from "@/pages/Home";
import { smoothScrollTo, startSmoothScroll, stopSmoothScroll } from "@/lib/smoothScroll";

/**
 * Secondary routes (and the whole admin app) are code-split so the initial
 * public landing bundle stays small. Home is eager because it is the most
 * common entry point; everything else loads on navigation.
 */
const AboutPage = lazy(() =>
  import("@/pages/AboutPage").then((m) => ({ default: m.AboutPage })),
);
const ExperiencePage = lazy(() =>
  import("@/pages/ExperiencePage").then((m) => ({ default: m.ExperiencePage })),
);
const SkillsPage = lazy(() =>
  import("@/pages/SkillsPage").then((m) => ({ default: m.SkillsPage })),
);
const ProjectsPage = lazy(() =>
  import("@/pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })),
);
const ProjectDetailPage = lazy(() =>
  import("@/pages/ProjectDetailPage").then((m) => ({ default: m.ProjectDetailPage })),
);
const BlogsPage = lazy(() =>
  import("@/pages/BlogsPage").then((m) => ({ default: m.BlogsPage })),
);
const BlogPostPage = lazy(() =>
  import("@/pages/BlogPostPage").then((m) => ({ default: m.BlogPostPage })),
);
const ResumePage = lazy(() =>
  import("@/pages/ResumePage").then((m) => ({ default: m.ResumePage })),
);
const MediaViewerPage = lazy(() =>
  import("@/pages/MediaViewerPage").then((m) => ({ default: m.MediaViewerPage })),
);
const ContactPage = lazy(() =>
  import("@/pages/ContactPage").then((m) => ({ default: m.ContactPage })),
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
      <span className="mono-label animate-pulse text-muted-foreground">loading…</span>
    </div>
  );
}

/**
 * Scroll to top (or to a hash target) once the new page has mounted. Running
 * this inside the keyed page shell (rather than on location change) keeps the
 * reset in sync with the enter animation instead of jumping mid-exit.
 */
function PageRoutes({ location }: { location: ReturnType<typeof useLocation> }) {
  const { pathname, hash } = location;

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        smoothScrollTo(el);
        return;
      }
    }
    smoothScrollTo(0, { immediate: true });
  }, [pathname, hash]);

  return (
    <Routes location={location}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/experience" element={<ExperiencePage />} />
      <Route path="/skills" element={<SkillsPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/projects/:slug" element={<ProjectDetailPage />} />
      <Route path="/blogs" element={<BlogsPage />} />
      <Route path="/blogs/:slug" element={<BlogPostPage />} />
      <Route path="/resume" element={<ResumePage />} />
      <Route path="/media/:id" element={<MediaViewerPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const PAGE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Route surface with a slick, direction-aware transition that applies to every
 * public page. Forward navigation slides the incoming page in from the right;
 * going back (POP) slides it in from the left, so history feels natural.
 */
function AnimatedRoutes() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reduce = useReducedMotion();

  // Suppress the slide-in on the very first paint only. This lives on the route
  // wrapper itself rather than on <AnimatePresence initial={false}>, because that
  // flag propagates down the motion tree and would also strip the scroll-reveal
  // sections of their hidden `initial` state (they would never animate on scroll).
  const firstRender = useRef(true);
  useEffect(() => {
    firstRender.current = false;
  }, []);

  const direction = navigationType === "POP" ? -1 : 1;
  const shift = reduce ? 0 : 34;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={firstRender.current ? false : { opacity: 0, x: direction * shift }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: direction * -shift }}
        transition={{ duration: reduce ? 0 : 0.32, ease: PAGE_EASE }}
      >
        <PageRoutes location={location} />
      </motion.div>
    </AnimatePresence>
  );
}

/** Public chrome: contour backdrop, nav, command palette, per-route view. */
function PublicLayout() {
  // Own the scroll for the whole public site (no-op under reduced motion or on
  // the admin route, which never mounts here).
  useEffect(() => {
    startSmoothScroll();
    return () => stopSmoothScroll();
  }, []);

  return (
    <>
      <ContourBackground />
      <ScrollProgress />
      <GlowTracker />
      <Navbar />
      <main className="relative z-10">
        <Suspense fallback={<RouteFallback />}>
          <AnimatedRoutes />
        </Suspense>
      </main>
      <CommandPalette />
      <BackToTop />
    </>
  );
}

/**
 * Keeps the `admin-route` flag on <html> in sync with the active route. The
 * public site runs at the reference's compact 81% rem base; the admin
 * dashboard opts back into the roomier 93.75% base via this class.
 */
function RouteClassManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.documentElement.classList.toggle("admin-route", pathname.startsWith("/admin"));
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ContentProvider>
          <BrowserRouter>
            <RouteClassManager />
            <Routes>
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<PublicLayout />} />
            </Routes>
            <Toaster position="bottom-right" richColors closeButton />
          </BrowserRouter>
        </ContentProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
