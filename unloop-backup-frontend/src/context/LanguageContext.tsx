import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_LOCALE,
  getTranslations,
  SUPPORTED_LOCALES,
  type TranslationDictionary,
} from '@/src/i18n';
import type {SupportedLanguage} from '@/src/types/api.types';

const LOCALE_STORAGE_KEY = 'unloop_ui_locale';

export interface LanguageContextValue {
  locale: SupportedLanguage;
  setLocale: (next: SupportedLanguage) => void;
  t: TranslationDictionary;
}

export const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => undefined,
  t: getTranslations(DEFAULT_LOCALE),
});

function readStoredLocale(): SupportedLanguage {
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw && (SUPPORTED_LOCALES as readonly string[]).includes(raw)) {
      return raw as SupportedLanguage;
    }
  } catch {
    // Ignore storage access restrictions gracefully.
  }
  return DEFAULT_LOCALE;
}

interface LanguageProviderProps {
  children: ReactNode;
  initialLocale?: SupportedLanguage;
}

/**
 * Manages the active UI language (English, Telugu, Hindi) across the UNLOOP workspace
 * without introducing any external backend dependency.
 */
export function LanguageProvider({children, initialLocale}: LanguageProviderProps) {
  const [locale, setLocaleState] = useState<SupportedLanguage>(
    () => initialLocale ?? readStoredLocale(),
  );

  const setLocale = useCallback((next: SupportedLanguage) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // Ignore storage access restrictions gracefully.
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: getTranslations(locale),
    }),
    [locale, setLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/**
 * Accesses the active locale, switcher, and typed translation dictionary.
 */
export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
