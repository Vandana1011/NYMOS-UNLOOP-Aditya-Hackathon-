import {ChevronDown, Package, Upload} from 'lucide-react';
import {useRef, useState} from 'react';
import {ImagePreview} from '@/src/components/investigation/ImagePreview';
import {useLanguage} from '@/src/context/LanguageContext';
import type {PackagingEvidenceState, ValidatedImageAsset} from '@/src/types/investigation';
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  validateAndWrapImageFile,
} from '@/src/utils/fileValidation';

interface PackagingEvidenceUploadProps {
  packaging: PackagingEvidenceState;
  onChangeSide: (side: 'front' | 'back', asset: ValidatedImageAsset | null) => void;
  disabled?: boolean;
}

interface PackagingSlotProps {
  side: 'front' | 'back';
  label: string;
  asset: ValidatedImageAsset | null;
  error?: string;
  onSelect: (asset: ValidatedImageAsset) => void;
  onRemove: () => void;
  onError: (message: string | undefined) => void;
  disabled: boolean;
}

function PackagingUploadSlot({
  side,
  label,
  asset,
  error,
  onSelect,
  onRemove,
  onError,
  disabled,
}: PackagingSlotProps) {
  const {t} = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <div>
      <label
        htmlFor={`packaging-${side}-input`}
        className="block font-body text-[13px] font-medium text-[#251C21]"
      >
        {label}
      </label>

      <input
        ref={inputRef}
        id={`packaging-${side}-input`}
        type="file"
        accept={IMAGE_ACCEPT_ATTRIBUTE}
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          const result = validateAndWrapImageFile(file);
          if (!result.ok) {
            onError(t.investigation.validation[result.errorCode]);
            return;
          }
          onError(undefined);
          onSelect(result.asset);
        }}
        className="sr-only"
      />

      <div className="mt-2">
        {asset ? (
          <ImagePreview
            asset={asset}
            label={label}
            onReplace={openPicker}
            onRemove={() => {
              onError(undefined);
              onRemove();
            }}
            disabled={disabled}
          />
        ) : (
          <button
            type="button"
            onClick={openPicker}
            disabled={disabled}
            className={`flex min-h-[96px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-60 ${
              error
                ? 'border-[#8C1D40] bg-[#F8F4EE]/70'
                : 'border-[#B85C7C]/40 bg-[#F8F4EE]/45 hover:border-[#681332]/60 hover:bg-[#EED6DF]/20'
            }`}
          >
            <Upload className="h-4 w-4 text-[#681332]" aria-hidden="true" />
            <span className="mt-2 font-body text-[13px] font-medium text-[#251C21]">
              {t.common.browseFiles}
            </span>
            <span className="mt-0.5 font-body text-[12px] text-[#78656E]">
              {t.investigation.packaging.uploadHint}
            </span>
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-1.5 text-[12.5px] text-[#8C1D40]">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Optional expandable Front & Back Packaging evidence uploader.
 * Explains potential identification benefits while clearly stating that uploading
 * packaging images does not automatically prove product authenticity.
 */
export function PackagingEvidenceUpload({
  packaging,
  onChangeSide,
  disabled = false,
}: PackagingEvidenceUploadProps) {
  const {t} = useLanguage();
  const [isExpanded, setIsExpanded] = useState(
    Boolean(packaging.front || packaging.back),
  );
  const [errors, setErrors] = useState<{front?: string; back?: string}>({});

  const selectedCount = Number(Boolean(packaging.front)) + Number(Boolean(packaging.back));

  return (
    <div className="border-t border-[#E5D5DA] pt-6">
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls="packaging-evidence-panel"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg py-1.5 text-left transition-colors hover:text-[#681332] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Package className="h-[18px] w-[18px] shrink-0 text-[#681332]" aria-hidden="true" />
          <span className="min-w-0">
            <span className="block font-body text-[14.5px] font-medium text-[#251C21]">
              {t.investigation.packaging.toggleTitle}
              {selectedCount > 0 && (
                <span className="ml-2 text-[12.5px] font-normal text-[#78656E] tabular-nums">
                  · {selectedCount}/2
                </span>
              )}
            </span>
            <span className="block font-body text-[12.5px] text-[#78656E]">
              {t.investigation.packaging.toggleSubtitle}
            </span>
          </span>
        </span>

        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#78656E] transition-transform duration-150 motion-reduce:transition-none ${
            isExpanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isExpanded && (
        <div id="packaging-evidence-panel" className="mt-5 space-y-5">
          <div className="space-y-2 text-[13px] leading-relaxed text-[#78656E]">
            <p>{t.investigation.packaging.explanation}</p>
            <p className="font-medium text-[#251C21]/85">
              {t.investigation.packaging.authenticityNote}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <PackagingUploadSlot
              side="front"
              label={t.investigation.packaging.frontLabel}
              asset={packaging.front}
              error={errors.front}
              onSelect={(asset) => onChangeSide('front', asset)}
              onRemove={() => onChangeSide('front', null)}
              onError={(msg) => setErrors((prev) => ({...prev, front: msg}))}
              disabled={disabled}
            />
            <PackagingUploadSlot
              side="back"
              label={t.investigation.packaging.backLabel}
              asset={packaging.back}
              error={errors.back}
              onSelect={(asset) => onChangeSide('back', asset)}
              onRemove={() => onChangeSide('back', null)}
              onError={(msg) => setErrors((prev) => ({...prev, back: msg}))}
              disabled={disabled}
            />
          </div>

          <p className="font-body text-[12.5px] text-[#78656E]">
            {t.investigation.packaging.pendingAdapterNotice}
          </p>
        </div>
      )}
    </div>
  );
}
