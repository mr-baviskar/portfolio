import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Lock, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { Button, Field, TextInput } from "@/admin/ui";

export function Login() {
  const { login, content } = useContent();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    try {
      await login(password);
      toast.success("Signed in");
    } catch (err) {
      toast.error(
        err instanceof ApiError && err.status === 401
          ? "Incorrect password"
          : err instanceof ApiError && err.status === 429
            ? "Too many attempts — try again later"
            : "Sign in failed",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-16">
      {/* Ambient backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(60%_100%_at_50%_0%,hsl(var(--foreground)/0.08),transparent_70%)]"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 console-grid opacity-[0.35] [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)]" />

      <div className="relative w-full max-w-sm">
        <div className="surface p-7 text-center shadow-[0_20px_60px_-30px_hsl(var(--foreground)/0.4)] sm:p-8">
          <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-card">
            <span
              className="absolute -inset-2 rounded-3xl bg-[radial-gradient(circle,hsl(var(--foreground)/0.14),transparent_70%)]"
              aria-hidden
            />
            <Lock className="relative h-5 w-5 text-brand" />
          </span>

          <h1 className="mt-5 font-grotesk text-xl font-bold tracking-tight text-foreground">
            Owner sign in
          </h1>
          <p className="mono-label mt-1.5 text-muted-foreground">
            {content.profile.wordmark}.admin dashboard
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4 text-left">
            <Field label="Password">
              <TextInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
                maxLength={200}
                placeholder="••••••••"
              />
            </Field>
            <Button type="submit" disabled={busy || !password} className="w-full">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
              sign in
            </Button>
          </form>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
            Your session is private to this browser
          </p>
        </div>

        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> back to site
        </Link>
      </div>
    </div>
  );
}
