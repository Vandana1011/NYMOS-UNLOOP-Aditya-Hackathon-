import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/BrandMark";
import { LanguageSelector } from "@/components/common/LanguageSelector";

export function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const hasInAppHistory = (window.history.state?.idx ?? 0) > 0;

  const handleBack = () => {
    if (hasInAppHistory) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EE] text-[#251C21]">
      <header className="border-b border-[#E5D9DD]/90 bg-[#F8F4EE]">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
              aria-label="UNLOOP Home"
            >
              <BrandMark size="sm" />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector />
            <button
              type="button"
              onClick={handleBack}
              aria-label={t("common.back")}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-sm font-medium text-[#3B3036] transition-colors hover:bg-[#EED6DF]/55 hover:text-[#681332]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t("common.back")}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {children}
      </main>

      <footer className="border-t border-[#E5D9DD] py-4 text-center text-xs text-[#665860]">
        <p>{t("footer.copyright")}</p>
      </footer>
    </div>
  );
}
