import {X} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';

interface URLInputProps {
  url: string;
  urlError?: string;
  onUrlChange: (value: string) => void;
  onClearUrl: () => void;
  disabled?: boolean;
}

/**
 * Scan-first URL / Product Link input.
 * Does not ask for manual product metadata prior to scanning.
 */
export function URLInput({
  url,
  urlError,
  onUrlChange,
  onClearUrl,
  disabled = false,
}: URLInputProps) {
  const {t} = useLanguage();

  return (
    <div
      id="investigation-panel-url"
      role="tabpanel"
      aria-labelledby="investigation-tab-url"
      className="space-y-2.5"
    >
      <label
        htmlFor="investigation-url-input"
        className="block font-body text-[13.5px] font-medium text-[#251C21]"
      >
        {t.investigation.fields.urlLabel}
      </label>

      <div className="relative">
        <input
          id="investigation-url-input"
          type="url"
          inputMode="url"
          value={url}
          onChange={(event) => onUrlChange(event.target.value)}
          placeholder={t.investigation.fields.urlPlaceholder}
          disabled={disabled}
          aria-invalid={Boolean(urlError)}
          aria-describedby={urlError ? 'investigation-url-error' : 'investigation-url-adapter-note'}
          className={`h-12 w-full rounded-lg border bg-[#FFFCF9] pr-12 pl-4 font-body text-[14.5px] text-[#251C21] placeholder:text-[#78656E]/65 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-60 ${
            urlError ? 'border-[#8C1D40]' : 'border-[#E5D5DA] hover:border-[#B85C7C]/60'
          }`}
        />
        {url.length > 0 && !disabled && (
          <button
            type="button"
            onClick={onClearUrl}
            aria-label={t.common.clear}
            className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#78656E] transition-colors hover:bg-[#EED6DF]/45 hover:text-[#681332]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {urlError && (
        <p id="investigation-url-error" role="alert" className="text-[13px] text-[#8C1D40]">
          {urlError}
        </p>
      )}

      <p
        id="investigation-url-adapter-note"
        className="font-body text-[12.5px] leading-relaxed text-[#78656E]"
      >
        {t.investigation.notices.urlAdapterPending}
      </p>
    </div>
  );
}
