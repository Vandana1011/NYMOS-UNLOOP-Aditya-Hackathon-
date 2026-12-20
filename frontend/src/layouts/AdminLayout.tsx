import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/BrandMark";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { buttonVariants } from "@/components/ui/Button";

/**
 * Separate protected Admin Portal layout (ADR-018).
 * Backend MUST independently enforce admin role authorization.
 */
export function AdminLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EE] text-[#251C21]">
      <header className="border-b border-white/15 bg-[#4E0D25] text-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark tone="light" size="sm" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              {t("admin.title")}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSelector tone="dark" />
            <Link
              to="/app/investigation"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "border-white/25 bg-white/10 text-white hover:bg-white/20",
              })}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t("admin.backToApp")}</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
