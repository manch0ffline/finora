import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

const sizeClass = {
  sm: "size-3.5",
  md: "size-5",
  lg: "size-8",
} as const;

export function Spinner({ className, size = "md", label }: SpinnerProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-2", className)}
      role="status"
      aria-live="polite"
    >
      <Loader2
        className={cn("animate-spin text-current opacity-90", sizeClass[size])}
      />
      {label ? (
        <span className="text-sm text-muted-foreground">{label}</span>
      ) : (
        <span className="sr-only">Loading</span>
      )}
    </span>
  );
}

interface LoadingBlockProps {
  label?: string;
  className?: string;
}

/** Centered spinner block for page sections */
export function LoadingBlock({
  label = "Loading…",
  className,
}: LoadingBlockProps) {
  return (
    <div
      className={cn(
        "flex min-h-[200px] flex-col items-center justify-center gap-3 py-12",
        className
      )}
    >
      <Spinner size="lg" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

interface LoadingOverlayProps {
  show: boolean;
  label?: string;
}

/** Semi-transparent overlay for in-place async work */
export function LoadingOverlay({ show, label }: LoadingOverlayProps) {
  if (!show) return null;

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center rounded-[inherit] bg-background/60 backdrop-blur-[2px]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 shadow-lg">
        <Spinner size="sm" />
        {label ? (
          <span className="text-sm font-medium">{label}</span>
        ) : null}
      </div>
    </div>
  );
}
