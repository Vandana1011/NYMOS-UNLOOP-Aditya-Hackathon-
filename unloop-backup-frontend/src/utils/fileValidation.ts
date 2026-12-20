import type {ImageValidationErrorCode, ValidatedImageAsset} from '@/src/types/investigation';

/**
 * Safe client-side image validation for screenshot and packaging evidence uploads.
 * Never claims authenticity or performs mock OCR.
 */

export const ALLOWED_IMAGE_MIME_TYPES: readonly string[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB

export const IMAGE_ACCEPT_ATTRIBUTE = 'image/jpeg,image/png,image/webp';

export type ImageValidationResult =
  | {ok: true; asset: ValidatedImageAsset}
  | {ok: false; errorCode: ImageValidationErrorCode};

/**
 * Validates file type and size before generating a local object preview URL.
 */
export function validateAndWrapImageFile(file: File): ImageValidationResult {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return {ok: false, errorCode: 'invalidFileType'};
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {ok: false, errorCode: 'fileTooLarge'};
  }

  return {
    ok: true,
    asset: {
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      sizeBytes: file.size,
      mimeType: file.type,
    },
  };
}

/**
 * Safely releases an object URL when replacing/removing an image or unmounting.
 */
export function revokeImageAsset(asset: ValidatedImageAsset | null | undefined): void {
  if (!asset?.previewUrl) {
    return;
  }
  try {
    URL.revokeObjectURL(asset.previewUrl);
  } catch {
    // Ignore environments without revokeObjectURL support.
  }
}

/**
 * Formats byte size into a compact human-readable string for preview captions.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}
