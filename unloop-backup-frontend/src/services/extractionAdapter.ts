import type {
  ExtractedInvestigationInfo,
  FieldEntry,
  InvestigationInputMode,
  PackagingEvidenceState,
  PromotionMetrics,
  ValidatedImageAsset,
} from '@/src/types/investigation';

/**
 * Modular extraction adapter boundary for Anjana's upcoming OCR, barcode,
 * packaging, and URL extraction backend endpoints.
 *
 * No API endpoints are invented here and no fake extraction results are returned.
 */

export interface ExtractionAdapterError {
  code: 'ADAPTER_NOT_CONNECTED';
  mode: InvestigationInputMode | 'packaging';
  message: string;
}

export type ExtractionAdapterResult =
  | {ok: true; extracted: ExtractedInvestigationInfo}
  | {ok: false; error: ExtractionAdapterError};

export interface InvestigationExtractionAdapter {
  readonly isUrlAdapterConnected: boolean;
  readonly isScreenshotAdapterConnected: boolean;
  readonly isPackagingAdapterConnected: boolean;
  extractFromUrl(
    url: string,
    packaging: PackagingEvidenceState,
    signal?: AbortSignal,
  ): Promise<ExtractionAdapterResult>;
  extractFromScreenshot(
    screenshot: ValidatedImageAsset,
    packaging: PackagingEvidenceState,
    signal?: AbortSignal,
  ): Promise<ExtractionAdapterResult>;
  extractFromPackaging(
    packaging: PackagingEvidenceState,
    signal?: AbortSignal,
  ): Promise<ExtractionAdapterResult>;
}

const emptyField = (): FieldEntry => ({
  value: '',
  provenance: 'unavailable',
});

/**
 * Constructs an empty ExtractedInvestigationInfo record marking every
 * field explicitly as unavailable until user input or backend extraction supplies it.
 */
export function createEmptyExtractedInfo(
  sourceType: InvestigationInputMode,
  sourceUrl = '',
): ExtractedInvestigationInfo {
  return {
    productName: emptyField(),
    brand: emptyField(),
    category: emptyField(),
    variant: emptyField(),
    quantity: emptyField(),
    manufacturer: emptyField(),
    claimText: emptyField(),
    ingredients: emptyField(),
    nutrition: emptyField(),
    barcode: emptyField(),
    fssaiLicence: emptyField(),
    originalPrice: emptyField(),
    offerPrice: emptyField(),
    buyQuantity: emptyField(),
    getQuantity: emptyField(),
    countdownObserved: emptyField(),
    sourceUrl: sourceUrl.trim()
      ? {value: sourceUrl.trim(), provenance: 'user_entered'}
      : emptyField(),
    sourceType,
  };
}

/**
 * Honest manual-text fallback: populates ONLY the user-entered claim text,
 * keeping all unprovided product/packaging/price details explicitly unavailable.
 */
export function buildManualTextExtraction(claimText: string): ExtractedInvestigationInfo {
  const info = createEmptyExtractedInfo('text');
  const trimmed = claimText.trim();
  if (trimmed.length > 0) {
    info.claimText = {value: trimmed, provenance: 'user_entered'};
  }
  return info;
}

/**
 * Pure deterministic arithmetic for price & promotion summary.
 * Never fabricates missing values or determines whether a discount is fake.
 */
export function computePromotionMetrics(info: ExtractedInvestigationInfo): PromotionMetrics {
  const parsePositiveNumber = (raw: string): number | null => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    if (!cleaned) return null;
    const parsed = Number.parseFloat(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  };

  const original = parsePositiveNumber(info.originalPrice.value);
  const offer = parsePositiveNumber(info.offerPrice.value);
  const buyQty = parsePositiveNumber(info.buyQuantity.value);
  const getQty = parsePositiveNumber(info.getQuantity.value);

  let discountPercent: number | null = null;
  if (original !== null && offer !== null && original >= offer) {
    discountPercent = Math.round(((original - offer) / original) * 1000) / 10;
  }

  let effectiveCostPerItem: number | null = null;
  if (offer !== null && buyQty !== null && getQty !== null && buyQty + getQty > 0) {
    effectiveCostPerItem = Math.round(((offer * buyQty) / (buyQty + getQty)) * 100) / 100;
  } else if (offer !== null && buyQty !== null && buyQty >= 1) {
    effectiveCostPerItem = Math.round((offer / buyQty) * 100) / 100;
  }

  return {discountPercent, effectiveCostPerItem};
}

/**
 * Checks whether a category string looks food/beverage-related so FSSAI licence
 * guidance is not indiscriminately applied to non-food products.
 */
export function isFoodCategory(category: string): boolean {
  const normalized = category.trim().toLowerCase();
  if (!normalized) return false;
  return /\b(food|beverage|drink|snack|grocery|dairy|nutrition|supplement|tea|coffee|juice|bakery|oil|spice|edible|protein)\b/.test(
    normalized,
  );
}

/**
 * Default adapter placeholder clearly reporting that Anjana's extraction
 * endpoints have not yet been connected.
 */
export const unconfiguredExtractionAdapter: InvestigationExtractionAdapter = {
  isUrlAdapterConnected: false,
  isScreenshotAdapterConnected: false,
  isPackagingAdapterConnected: false,

  async extractFromUrl() {
    return {
      ok: false,
      error: {
        code: 'ADAPTER_NOT_CONNECTED',
        mode: 'url',
        message:
          'Automated URL extraction is unavailable until the backend extraction adapter is connected. You can enter the advertisement text manually instead.',
      },
    };
  },

  async extractFromScreenshot() {
    return {
      ok: false,
      error: {
        code: 'ADAPTER_NOT_CONNECTED',
        mode: 'screenshot',
        message:
          'Screenshot OCR extraction is unavailable until the backend extraction adapter is connected. You can enter the advertisement text manually instead.',
      },
    };
  },

  async extractFromPackaging() {
    return {
      ok: false,
      error: {
        code: 'ADAPTER_NOT_CONNECTED',
        mode: 'packaging',
        message:
          'Packaging OCR extraction is unavailable until the backend packaging adapter is connected.',
      },
    };
  },
};
