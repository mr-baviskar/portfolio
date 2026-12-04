import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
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
        <p className="font-grotesk text-[clamp(5rem,20vw,10rem)] font-bold leading-none tracking-tight text-foreground/10">
          404
        </p>
        <p className="mono-label -mt-6 text-brand">route not found</p>
        <h1 className="font-grotesk text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Page not found
        </h1>
        <p className="max-w-md font-mono text-sm text-muted-foreground">
          <span className="text-foreground/80">{pathname}</span> — no such route on this host.
        </p>
        <Link
          to="/"
          className="group mt-2 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          back home
        </Link>
      </div>
    </>
  );
}
