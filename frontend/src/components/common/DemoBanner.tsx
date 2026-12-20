import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface DemoBannerProps {
  className?: string;
}

/**
 * Unmistakable banner separating illustrative Demo Mode data
 * from live backend investigation results (ADR-017).
 */
export function DemoBanner({ className }: DemoBannerProps) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E9CFA0] bg-[#FCF4E2] px-3.5 py-2 text-xs font-medium text-[#915B00]",
        className
      )}
    >
      <span className="inline-flex items-center gap-2">
        <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
        <strong className="tracking-wide">{t("demo.label")}</strong>
      </span>
      <span className="text-[11px] text-[#7A4D00]">{t("workspace.demoNote")}</span>
    </div>
  );
}
