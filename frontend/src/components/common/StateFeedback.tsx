import { AlertTriangle, Inbox, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface StateFeedbackProps {
  kind: "loading" | "empty" | "error" | "unavailable";
  title: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function StateFeedback({
  kind,
  title,
  message,
  onRetry,
  retryLabel = "Try again",
  className,
}: StateFeedbackProps) {
  const Icon = kind === "loading" ? Loader2 : kind === "error" ? AlertTriangle : Inbox;

  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-[#E5D9DD] bg-white px-6 py-10 text-center",
        className
      )}
    >
      <div
        className={cn(
          "mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full",
          kind === "error" ? "bg-[#FCEBEC] text-[#A32028]" : "bg-[#EED6DF]/60 text-[#681332]"
        )}
      >
        <Icon className={cn("h-5 w-5", kind === "loading" && "animate-spin")} aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-bold text-[#251C21]">{title}</h3>
      {message && <p className="mt-1.5 max-w-md text-sm text-[#665860]">{message}</p>}
      {kind === "error" && onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
