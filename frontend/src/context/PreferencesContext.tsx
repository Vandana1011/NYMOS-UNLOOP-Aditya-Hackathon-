import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import i18n from "@/i18n";
import type { SupportedLanguage } from "@/types/investigation";

const LANG_STORAGE_KEY = "unloop.lang";
const REDUCED_MOTION_KEY = "unloop.reducedMotion";
const DEMO_MODE_KEY = "unloop.demoMode";

interface PreferencesContextValue {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
  demoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function readStoredLanguage(): SupportedLanguage {
  const stored = localStorage.getItem(LANG_STORAGE_KEY);
  if (stored === "en" || stored === "hi" || stored === "te") {
    return stored;
  }
  return "en";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<SupportedLanguage>(readStoredLanguage);
  const [reducedMotion, setReducedMotionState] = useState<boolean>(() => {
    const stored = localStorage.getItem(REDUCED_MOTION_KEY);
    if (stored === "true" || stored === "false") return stored === "true";
    return typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false;
  });
  const [demoMode, setDemoModeState] = useState<boolean>(() => {
    return localStorage.getItem(DEMO_MODE_KEY) === "true";
  });

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
    document.documentElement.lang = language;
    localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
    localStorage.setItem(REDUCED_MOTION_KEY, String(reducedMotion));
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem(DEMO_MODE_KEY, String(demoMode));
  }, [demoMode]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      language,
      setLanguage: setLanguageState,
      reducedMotion,
      setReducedMotion: setReducedMotionState,
      demoMode,
      setDemoMode: setDemoModeState,
    }),
    [language, reducedMotion, demoMode]
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within a PreferencesProvider.");
  }
  return ctx;
}
