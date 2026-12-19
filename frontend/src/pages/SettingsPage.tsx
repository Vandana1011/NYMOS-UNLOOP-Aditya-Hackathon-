import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { useInvestigation } from "@/context/InvestigationContext";
import { usePreferences } from "@/context/PreferencesContext";
import { useUserData } from "@/context/UserDataContext";
import { logoutRequest } from "@/services/authService";

export function SettingsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { clearInvestigation } = useInvestigation();
  const { reducedMotion, setReducedMotion, demoMode, setDemoMode } = usePreferences();
  const { clearDiary } = useUserData();
  const [cleared, setCleared] = useState(false);

  const handleClearDiary = () => {
    if (window.confirm(t("diary.confirmClear"))) {
      clearDiary();
      setCleared(true);
      window.setTimeout(() => setCleared(false), 3000);
    }
  };

  const handleLogout = async () => {
    await logoutRequest();
    clearInvestigation();
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#251C21]">
          {t("settings.title")}
        </h2>
        <p className="mt-1 text-sm text-[#665860]">{t("settings.subtitle")}</p>
      </div>

      <Card className="divide-y divide-[#E5D9DD]">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-display text-sm font-bold text-[#251C21]">
              {t("settings.languageLabel")}
            </p>
            <p className="mt-0.5 text-xs text-[#665860]">{t("settings.languageDesc")}</p>
          </div>
          <LanguageSelector />
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div>
            <p className="font-display text-sm font-bold text-[#251C21]">
              {t("settings.reducedMotionLabel")}
            </p>
            <p className="mt-0.5 text-xs text-[#665860]">{t("settings.reducedMotionDesc")}</p>
          </div>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
            className="h-5 w-5 shrink-0 rounded accent-[#681332]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 p-5">
          <div>
            <p className="font-display text-sm font-bold text-[#251C21]">
              {t("settings.demoModeLabel")}
            </p>
            <p className="mt-0.5 text-xs text-[#665860]">{t("settings.demoModeDesc")}</p>
          </div>
          <input
            type="checkbox"
            checked={demoMode}
            onChange={(e) => setDemoMode(e.target.checked)}
            className="h-5 w-5 shrink-0 rounded accent-[#681332]"
          />
        </label>
      </Card>

      <Card className="space-y-4 p-5">
        <h3 className="font-display text-sm font-bold text-[#251C21]">
          {t("settings.privacyTitle")}
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleClearDiary}>
            <Trash2 className="h-4 w-4 text-[#A32028]" aria-hidden="true" />
            {t("settings.clearLocalDiary")}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-[#A32028]">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t("workspace.nav.logout")}
          </Button>
        </div>
        {cleared && (
          <p role="status" className="text-xs font-medium text-[#1D6F42]">
            {t("settings.clearedMessage")}
          </p>
        )}
      </Card>
    </div>
  );
}

export default SettingsPage;
