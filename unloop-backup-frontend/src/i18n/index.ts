import {en} from '@/src/i18n/locales/en';
import {hi} from '@/src/i18n/locales/hi';
import {te} from '@/src/i18n/locales/te';
import type {TranslationDictionary} from '@/src/i18n/types';
import type {SupportedLanguage} from '@/src/types/api.types';

/**
 * Registry of supported UNLOOP frontend locales aligned with backend
 * `language` enum values ('en' | 'te' | 'hi').
 */
export const DEFAULT_LOCALE: SupportedLanguage = 'en';

export const SUPPORTED_LOCALES: readonly SupportedLanguage[] = ['en', 'te', 'hi'] as const;

export const translations: Readonly<Record<SupportedLanguage, TranslationDictionary>> = {
  en,
  te,
  hi,
};

/**
 * Returns the complete translation dictionary for the given locale,
 * safely falling back to English if an unsupported value is supplied.
 */
export function getTranslations(locale: string = DEFAULT_LOCALE): TranslationDictionary {
  if (locale === 'te') return translations.te;
  if (locale === 'hi') return translations.hi;
  return translations.en;
}

export type {TranslationDictionary} from '@/src/i18n/types';
