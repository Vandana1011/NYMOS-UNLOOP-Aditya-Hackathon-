import {Upload} from 'lucide-react';
import {type DragEvent, useRef, useState} from 'react';
import {ImagePreview} from '@/src/components/investigation/ImagePreview';
import {useLanguage} from '@/src/context/LanguageContext';
import type {ValidatedImageAsset} from '@/src/types/investigation';
import {
  IMAGE_ACCEPT_ATTRIBUTE,
  validateAndWrapImageFile,
} from '@/src/utils/fileValidation';

interface ScreenshotInputProps {
  asset: ValidatedImageAsset | null;
  fileError?: string;
  onSelectAsset: (asset: ValidatedImageAsset) => void;
  onRemoveAsset: () => void;
  onFileError: (message: string | undefined) => void;
  disabled?: boolean;
}

/**
 * Scan-first advertisement screenshot upload area with drag-and-drop,
 * browse button, MIME/size validation, and replace/remove preview controls.
 */
export function ScreenshotInput({
  asset,
  fileError,
  onSelectAsset,
  onRemoveAsset,
  onFileError,
  disabled = false,
}: ScreenshotInputProps) {
  const {t} = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (!file || disabled) return;
    const result = validateAndWrapImageFile(file);
    if (!result.ok) {
      onFileError(t.investigation.validation[result.errorCode]);
      return;
    }
    onFileError(undefined);
    onSelectAsset(result.asset);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const openFilePicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <div
      id="investigation-panel-screenshot"
      role="tabpanel"
      aria-labelledby="investigation-tab-screenshot"
      className="space-y-2.5"
    >
      <label
        htmlFor="investigation-screenshot-file"
        className="block font-body text-[13.5px] font-medium text-[#251C21]"
      >
        {t.investigation.tabs.screenshot}
      </label>

      <input
        ref={inputRef}
        id="investigation-screenshot-file"
        type="file"
        accept={IMAGE_ACCEPT_ATTRIBUTE}
        disabled={disabled}
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
        className="sr-only"
      />

      <div>
        {asset ? (
          <ImagePreview
            asset={asset}
            label={t.investigation.tabs.screenshot}
            onReplace={openFilePicker}
            onRemove={() => {
              onFileError(undefined);
              onRemoveAsset();
            }}
            disabled={disabled}
          />
        ) : (
          <div
            onDragEnter={(event) => {
              event.preventDefault();
              if (!disabled) setIsDragging(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (!disabled) setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center transition-colors duration-150 ${
              isDragging
                ? 'border-[#681332] bg-[#EED6DF]/35'
                : fileError
                  ? 'border-[#8C1D40] bg-[#F8F4EE]/70'
                  : 'border-[#B85C7C]/45 bg-[#F8F4EE]/55 hover:border-[#681332]/60'
            }`}
          >
            <Upload className="h-6 w-6 text-[#681332]" aria-hidden="true" />
            <p className="mt-3 font-body text-[14.5px] font-medium text-[#251C21]">
              {t.investigation.fields.screenshotDropTitle}
            </p>
            <p className="mt-1 font-body text-[13px] text-[#78656E]">
              {t.investigation.fields.screenshotDropHint}
            </p>

            <button
              type="button"
              onClick={openFilePicker}
              disabled={disabled}
              className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg border border-[#681332]/30 bg-[#FFFCF9] px-5 py-2 font-body text-[13.5px] font-medium text-[#681332] transition-colors hover:border-[#681332] hover:bg-[#EED6DF]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {t.common.browseFiles}
            </button>

            <p className="mt-4 font-body text-[12px] text-[#78656E]">
              {t.investigation.fields.screenshotAcceptedFormats}
            </p>
          </div>
        )}
      </div>

      {fileError && (
        <p role="alert" className="text-[13px] text-[#8C1D40]">
          {fileError}
        </p>
      )}

      <p className="font-body text-[12.5px] leading-relaxed text-[#78656E]">
        {t.investigation.notices.screenshotAdapterPending}
      </p>
    </div>
  );
}
