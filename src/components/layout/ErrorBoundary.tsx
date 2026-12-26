import { Component, type ErrorInfo, type ReactNode } from "react";
import { ArrowLeft, RotateCw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches render-time errors anywhere below it and swaps in a styled error
 * page instead of a blank screen. The styling is intentionally self-contained
 * (no dependency on providers) so it renders even if the app is broken.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Kept for debugging; harmless in production.
    console.error("Uncaught error:", error, info);
  }

  private reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return <ErrorScreen error={this.state.error} onRetry={this.reset} />;
    }
    return this.props.children;
  }
}

function ErrorScreen({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-grotesk text-[clamp(4rem,16vw,8rem)] font-bold leading-none tracking-tight text-foreground/10">
        error
      </p>
      <p className="mono-label -mt-6 text-brand">something broke</p>
      <h1 className="font-grotesk text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Unexpected error
      </h1>
      <p className="max-w-md font-mono text-xs leading-relaxed text-muted-foreground">
        {error.message || "An unexpected error occurred while rendering this page."}
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="group inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-mono text-xs uppercase tracking-wider text-brand-foreground transition-opacity hover:opacity-90"
        >
          <RotateCw className="h-4 w-4 transition-transform group-hover:rotate-90" />
          try again
        </button>
        <a
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-brand hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          back home
        </a>
      </div>
    </div>
  );
}
