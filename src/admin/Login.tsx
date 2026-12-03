import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useContent } from "@/content/ContentProvider";
import { Button, Field, TextInput } from "@/admin/ui";

export function Login() {
  const { login } = useContent();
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
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        <div className="rounded-lg border border-border bg-card p-6">
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-secondary">
              <Lock className="h-4 w-4 text-brand" />
            </span>
            <div>
              <p className="font-grotesk text-lg font-bold tracking-tight text-foreground">
                Owner sign in
              </p>
              <p className="mono-label text-muted-foreground">admin dashboard</p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Password">
              <TextInput
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                autoFocus
                placeholder="••••••••"
              />
            </Field>
            <Button type="submit" disabled={busy || !password} className="w-full">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              sign in
            </Button>
          </form>
        </div>

        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> back to site
        </Link>
      </div>
    </div>
  );
}
