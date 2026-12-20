import {Globe, ShieldCheck} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import {SUPPORTED_LOCALES, translations} from '@/src/i18n';
import type {SupportedLanguage} from '@/src/types/api.types';

interface InvestigationOptionsPanelProps {
  includeRegulatoryEvidence: boolean;
  onToggleRegulatoryEvidence: (checked: boolean) => void;
  disabled?: boolean;
}

/**
 * Optional investigation controls: regulatory evidence toggle, active language selector
 * (English / Telugu / Hindi), and explicit separation between Claim Herd batch analysis
 * and personal exposure tracking.
 */
export function InvestigationOptionsPanel({
  includeRegulatoryEvidence,
  onToggleRegulatoryEvidence,
  disabled = false,
}: InvestigationOptionsPanelProps) {
  const {locale, setLocale} = useLanguage();

  return (
    <div className="space-y-4 border-t border-[#E5D5DA] pt-6">
      <h3 className="font-editorial text-[1.15rem] font-medium text-[#251C21]">
        Investigation Options
      </h3>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/55 p-4 transition-colors hover:border-[#B85C7C]/60">
          <input
            type="checkbox"
            checked={includeRegulatoryEvidence}
            disabled={disabled}
            onChange={(event) => onToggleRegulatoryEvidence(event.target.checked)}
            className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#681332]"
          />
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 font-body text-[13.5px] font-medium text-[#251C21]">
              <ShieldCheck className="h-4 w-4 text-[#681332]" aria-hidden="true" />
              Include regulatory evidence
            </span>
            <span className="mt-1 block font-body text-[12.5px] leading-relaxed text-[#78656E]">
              Sets <code className="text-[11.5px]">include_identity_regulatory_evidence</code> when
              submitting analysis to the backend. Defaults to off.
            </span>
          </span>
        </label>

        <div className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/55 p-4">
          <label
            htmlFor="review-language-select"
            className="flex items-center gap-1.5 font-body text-[13.5px] font-medium text-[#251C21]"
          >
            <Globe className="h-4 w-4 text-[#681332]" aria-hidden="true" />
            Analysis language
          </label>
          <select
            id="review-language-select"
            value={locale}
            disabled={disabled}
            onChange={(event) => setLocale(event.target.value as SupportedLanguage)}
            className="mt-2 h-10 w-full cursor-pointer rounded-md border border-[#E5D5DA] bg-[#FFFCF9] px-3 font-body text-[13.5px] font-medium text-[#251C21] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
          >
            {SUPPORTED_LOCALES.map((code) => (
              <option key={code} value={code}>
                {translations[code].meta.englishName} ({translations[code].meta.nativeName})
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="font-body text-[12.5px] leading-relaxed text-[#78656E]">
        Claim Herd batch comparison is kept strictly separate from your personal exposure diary.
        Only legitimately submitted claim records are included — no synthetic ad IDs or background
        tracking records are created.
      </p>
    </div>
  );
}
