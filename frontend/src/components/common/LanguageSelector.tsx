import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePreferences } from "@/context/PreferencesContext";
import { cn } from "@/lib/utils";
import type { SupportedLanguage } from "@/types/investigation";

interface LanguageSelectorProps {
  className?: string;
  tone?: "light" | "dark";
}

const LANGUAGE_OPTIONS: { code: SupportedLanguage; label: string }[] = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];

export function LanguageSelector({ className, tone = "light" }: LanguageSelectorProps) {
  const { t } = useTranslation();
  const { language, setLanguage } = usePreferences();

  return (
    <label
      className={cn(
        "relative inline-flex min-h-9 items-center gap-1.5 rounded-[10px] border px-2.5 text-sm font-medium transition-colors",
        tone === "dark"
          ? "border-white/25 bg-white/10 text-white hover:bg-white/15"
          : "border-[#E5D9DD] bg-white text-[#251C21] hover:border-[#B85C7C]",
        className
      )}
    >
      <Globe className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
      <span className="sr-only">{t("nav.language")}</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value as SupportedLanguage)}
        aria-label={t("nav.language")}
        className={cn(
          "cursor-pointer appearance-none bg-transparent pr-1 text-sm font-medium focus:outline-none",
          tone === "dark" ? "text-white [&>option]:text-[#251C21]" : "text-[#251C21]"
        )}
      >
        {LANGUAGE_OPTIONS.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
