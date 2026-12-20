import {X} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';

interface TextInputProps {
  claimText: string;
  claimError?: string;
  onClaimTextChange: (value: string) => void;
  onClearClaim: () => void;
  disabled?: boolean;
}

/**
 * Scan-first manual Text advertisement/claim input fallback.
 * Product details are reviewed or supplied after extraction rather than before.
 */
export function TextInput({
  claimText,
  claimError,
  onClaimTextChange,
  onClearClaim,
  disabled = false,
}: TextInputProps) {
  const {t} = useLanguage();

  return (
    <div
      id="investigation-panel-text"
      role="tabpanel"
      aria-labelledby="investigation-tab-text"
      className="space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="investigation-text-claim"
          className="font-body text-[13.5px] font-medium text-[#251C21]"
        >
          {t.investigation.fields.claimTextLabel}
        </label>
        {claimText.length > 0 && !disabled && (
          <button
            type="button"
            onClick={onClearClaim}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 font-body text-[12.5px] font-medium text-[#78656E] transition-colors hover:bg-[#EED6DF]/40 hover:text-[#681332]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.common.clear}</span>
          </button>
        )}
      </div>

      <textarea
        id="investigation-text-claim"
        rows={6}
        value={claimText}
        onChange={(event) => onClaimTextChange(event.target.value)}
        placeholder={t.investigation.fields.claimTextPlaceholder}
        disabled={disabled}
        aria-invalid={Boolean(claimError)}
        aria-describedby={claimError ? 'investigation-text-error' : 'investigation-text-count'}
        className={`w-full resize-y rounded-lg border bg-[#FFFCF9] px-4 py-3.5 font-body text-[14.5px] leading-[1.65] text-[#251C21] placeholder:text-[#78656E]/65 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-60 ${
          claimError ? 'border-[#8C1D40]' : 'border-[#E5D5DA] hover:border-[#B85C7C]/60'
        }`}
      />

      <div className="flex items-center justify-between gap-3">
        {claimError ? (
          <p id="investigation-text-error" role="alert" className="text-[13px] text-[#8C1D40]">
            {claimError}
          </p>
        ) : (
          <span />
        )}
        <p
          id="investigation-text-count"
          className="shrink-0 font-body text-[12.5px] text-[#78656E] tabular-nums"
        >
          {claimText.length} {t.investigation.fields.characterCountSuffix}
        </p>
      </div>
    </div>
  );
}
