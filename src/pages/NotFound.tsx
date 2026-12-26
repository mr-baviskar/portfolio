import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Seo } from "@/components/Seo";

const QUICK_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Projects", to: "/projects" },
  { label: "Contact", to: "/contact" },
];

export function NotFound() {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();

  useEffect(() => {
    console.warn("404: attempted route:", pathname);
  }, [pathname]);

  return (
    <>
      <Seo title="404 | Yash Baviskar" path="/404" />
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
        <motion.p
          initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
          className="font-grotesk text-[clamp(5rem,20vw,10rem)] font-bold leading-none tracking-tight text-foreground/10"
        >
          404
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.08, ease: "easeOut" }}
          className="-mt-6 flex flex-col items-center gap-3"
        >
          <p className="mono-label text-brand">route not found</p>
          <h1 className="font-grotesk text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Page not found
          </h1>
          <p className="max-w-md font-mono text-sm text-muted-foreground">
            <span className="text-foreground/80">{pathname}</span> — no such route on this host.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.16, ease: "easeOut" }}
          className="flex flex-col items-center gap-5"
        >
          <Link
            to="/"
            className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider text-brand-foreground transition-opacity hover:opacity-90"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            back home
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span className="mono-label text-muted-foreground">or jump to</span>
            {QUICK_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="group inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-foreground/70 transition-colors hover:text-brand"
              >
                {l.label}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </>
  );
}
