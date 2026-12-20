import {useLanguage} from '@/src/context/LanguageContext';
import type {SupportedLanguage} from '@/src/types/api.types';
import {LANGUAGE_LABELS, VOICE_LOCALE_MAP} from '@/src/utils/voiceEngine';

interface VoiceLanguageSelectorProps {
  selectedLanguage: SupportedLanguage;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  cachedLanguages: Partial<Record<SupportedLanguage, boolean>>;
  disabled?: boolean;
}

const LANGUAGES: readonly SupportedLanguage[] = ['en', 'te', 'hi'];

/**
 * Audio-only language selector for the Vernacular Voice Companion.
 * Controls spoken playback (`en-IN`, `te-IN`, `hi-IN`) independently from
 * the global application interface language.
 */
export function VoiceLanguageSelector({
  selectedLanguage,
  onSelectLanguage,
  cachedLanguages,
  disabled = false,
}: VoiceLanguageSelectorProps) {
  const {t} = useLanguage();

  return (
    <div className="space-y-2">
      <div className="space-y-0.5">
        <p
          id="voice-audio-language-label"
          className="font-body text-[12.5px] font-semibold text-[#251C21]"
        >
          {t.emotionalAppeal.audioLanguageLabel}
        </p>
        <p className="font-body text-[12px] text-[#78656E]">
          {t.emotionalAppeal.audioLanguageHint}
        </p>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="voice-audio-language-label"
        className="flex flex-wrap gap-2"
      >
        {LANGUAGES.map((lang) => {
          const isSelected = selectedLanguage === lang;
          const hasCached = Boolean(cachedLanguages[lang]);
          return (
            <button
              key={lang}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onSelectLanguage(lang)}
              className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-1.5 font-body text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? 'border-[#681332] bg-[#681332] font-semibold text-[#F8F4EE]'
                  : 'border-[#E5D5DA] bg-[#FFFCF9] text-[#251C21] hover:border-[#681332]/40 hover:text-[#681332]'
              }`}
            >
              <span>{LANGUAGE_LABELS[lang]}</span>
              <span
                className={`text-[11px] font-mono ${
                  isSelected ? 'text-[#EED6DF]' : 'text-[#78656E]'
                }`}
              >
                {VOICE_LOCALE_MAP[lang]}
              </span>
              {!hasCached && <span className="sr-only">(fetch required)</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

