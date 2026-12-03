import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Seo } from "@/components/Seo";

export function NotFound() {
  const { pathname } = useLocation();

  useEffect(() => {
    console.warn("404: attempted route:", pathname);
  }, [pathname]);

  return (
    <>
      <Seo title="404 | Yash Baviskar" path="/404" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="mono-label text-brand">error 404</p>
        <h1 className="font-grotesk text-5xl font-bold tracking-tight text-foreground">Page not found</h1>
        <p className="max-w-md font-mono text-sm text-muted-foreground">
          {pathname} — no such route on this host.
        </p>
        <Link
          to="/"
          className="mt-2 rounded-md bg-brand px-5 py-2.5 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
        >
          back home
        </Link>
      </div>
    </>
  );
}
