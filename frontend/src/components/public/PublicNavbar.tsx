import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/BrandMark";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function PublicNavbar() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5D9DD]/90 bg-[#F8F4EE]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          aria-label="UNLOOP Home"
        >
          <BrandMark size="sm" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
          <a
            href="#about"
            className="text-sm font-medium text-[#3B3036] transition-colors hover:text-[#681332]"
          >
            {t("nav.about")}
          </a>
          <a
            href="#features"
            className="text-sm font-medium text-[#3B3036] transition-colors hover:text-[#681332]"
          >
            {t("nav.features")}
          </a>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <LanguageSelector />
          <Link
            to="/login"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "min-h-9")}
          >
            {t("nav.login")}
          </Link>
          <Link
            to="/register"
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "min-h-9")}
          >
            {t("nav.signUp")}
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-menu"
            aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E5D9DD] bg-white text-[#251C21] transition-colors hover:border-[#B85C7C] hover:text-[#681332]"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div
          id="public-mobile-menu"
          className="border-t border-[#E5D9DD] bg-[#F8F4EE] px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <a
              href="#about"
              onClick={closeMenu}
              className="rounded-[10px] px-3 py-2.5 text-sm font-medium text-[#251C21] hover:bg-[#EED6DF]/55"
            >
              {t("nav.about")}
            </a>
            <a
              href="#features"
              onClick={closeMenu}
              className="rounded-[10px] px-3 py-2.5 text-sm font-medium text-[#251C21] hover:bg-[#EED6DF]/55"
            >
              {t("nav.features")}
            </a>
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E5D9DD] pt-4">
            <LanguageSelector className="w-full justify-between" />
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={closeMenu}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
              >
                {t("nav.login")}
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className={cn(buttonVariants({ variant: "primary", size: "sm" }), "w-full")}
              >
                {t("nav.signUp")}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
