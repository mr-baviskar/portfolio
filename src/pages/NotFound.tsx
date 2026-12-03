import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Seo } from "@/components/Seo";

export function NotFound() {
  const { pathname } = useLocation();

  useEffect(() => {
    console.warn("404: User attempted to access non-existent route:", pathname);
  }, [pathname]);

  return (
    <>
      <Seo title="404 | Yash Baviskar" path="/404" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-mono text-sm uppercase tracking-widest text-muted-foreground">Error 404</p>
        <h1 className="font-grotesk text-5xl font-black tracking-tight text-foreground">Page not found</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          The page <span className="font-mono">{pathname}</span> doesn't exist.
        </p>
        <Link
          to="/"
          className="mt-2 rounded-lg bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
        >
          Back home
        </Link>
      </div>
    </>
  );
}
