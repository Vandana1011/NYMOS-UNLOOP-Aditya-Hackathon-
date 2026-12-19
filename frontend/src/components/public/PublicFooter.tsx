import { useTranslation } from "react-i18next";
import { BrandMark } from "@/components/brand/BrandMark";

export function PublicFooter() {
  const { t } = useTranslation();

  return (
    <footer className="bg-[#681332] text-[#F8F4EE]">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <BrandMark tone="light" size="sm" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#EED6DF]">
              {t("publicHome.hero.title")}
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-white">
              {t("footer.projectTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#EED6DF]/90">
              {t("footer.projectBody")}
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-white">
              {t("footer.privacyTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#EED6DF]/90">
              {t("footer.privacyBody")}
            </p>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold text-white">
              {t("footer.disclaimerTitle")}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#EED6DF]/90">
              {t("footer.disclaimerBody")}
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-center text-xs text-[#EED6DF]/90 sm:flex sm:items-center sm:justify-between sm:text-left">
          <p>{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
