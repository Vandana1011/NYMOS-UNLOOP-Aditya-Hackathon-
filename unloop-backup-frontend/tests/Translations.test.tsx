import {describe, expect, it} from 'vitest';
import {
  DEFAULT_LOCALE,
  getTranslations,
  SUPPORTED_LOCALES,
  translations,
} from '@/src/i18n';

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return collectKeys(value as Record<string, unknown>, path);
    }
    return [path];
  });
}

describe('UNLOOP Multilingual Translation Files (en, te, hi)', () => {
  it('supports English, Telugu, and Hindi matching the backend language enum', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(SUPPORTED_LOCALES).toEqual(['en', 'te', 'hi']);
  });

  it('maintains strict key parity and nonempty values across en, te, and hi', () => {
    const enKeys = collectKeys(translations.en as unknown as Record<string, unknown>).sort();

    for (const locale of SUPPORTED_LOCALES) {
      const dict = getTranslations(locale);
      const localeKeys = collectKeys(dict as unknown as Record<string, unknown>).sort();
      expect(localeKeys).toEqual(enKeys);

      expect(dict.decisions.PURCHASED.length).toBeGreaterThan(0);
      expect(dict.decisions.POSTPONED.length).toBeGreaterThan(0);
      expect(dict.decisions.NOT_PURCHASED.length).toBeGreaterThan(0);
      expect(dict.common.brandName).toBe('UNLOOP');
    }
  });

  it('falls back safely to English for unsupported locale codes', () => {
    expect(getTranslations('unknown').meta.locale).toBe('en');
  });
});
