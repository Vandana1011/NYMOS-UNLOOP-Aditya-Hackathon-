import {ImageOff, RefreshCw, Trash2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {ValidatedImageAsset} from '@/src/types/investigation';
import {formatFileSize} from '@/src/utils/fileValidation';

interface ImagePreviewProps {
  asset: ValidatedImageAsset;
  label: string;
  onReplace: () => void;
  onRemove: () => void;
  disabled?: boolean;
}

/**
 * Displays a locally validated image preview with resilient fallback rendering,
 * tabular file size metadata, and accessible Replace / Remove controls.
 */
export function ImagePreview({
  asset,
  label,
  onReplace,
  onRemove,
  disabled = false,
}: ImagePreviewProps) {
  const {t} = useLanguage();
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [asset.previewUrl]);

  return (
    <div className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/60 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E5D5DA] bg-[#FFFCF9] sm:h-28 sm:w-40">
          {!hasError ? (
            <img
              src={asset.previewUrl}
              alt={`${label} preview: ${asset.name}`}
              referrerPolicy="no-referrer"
              onError={() => setHasError(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 px-3 text-center text-[#78656E]">
              <ImageOff className="h-5 w-5" aria-hidden="true" />
              <span className="text-[12px] leading-snug">{t.investigation.notices.imageLoadError}</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-[14px] font-medium text-[#251C21]" title={asset.name}>
            {asset.name}
          </p>
          <p className="mt-1 font-body text-[12.5px] text-[#78656E] tabular-nums">
            {formatFileSize(asset.sizeBytes)}
            <span className="mx-1.5 text-[#E5D5DA]" aria-hidden="true">
              ·
            </span>
            <span>{asset.mimeType.replace('image/', '').toUpperCase()}</span>
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onReplace}
              disabled={disabled}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-1.5 font-body text-[13px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/40 hover:text-[#681332] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.replace}</span>
            </button>

            <button
              type="button"
              onClick={onRemove}
              disabled={disabled}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-1.5 font-body text-[13px] font-medium text-[#681332] transition-colors hover:border-[#681332]/40 hover:bg-[#EED6DF]/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.common.remove}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
