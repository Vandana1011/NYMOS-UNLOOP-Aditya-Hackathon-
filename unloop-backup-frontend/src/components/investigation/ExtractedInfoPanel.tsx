import {ArrowLeft} from 'lucide-react';
import {computePromotionMetrics, isFoodCategory} from '@/src/services/extractionAdapter';
import type {
  DataProvenance,
  ExtractedInvestigationInfo,
  FieldEntry,
} from '@/src/types/investigation';

interface ExtractedInfoPanelProps {
  info: ExtractedInvestigationInfo;
  onUpdateField: <K extends keyof ExtractedInvestigationInfo>(
    field: K,
    value: string,
  ) => void;
  onBackToScan: () => void;
  disabled?: boolean;
}

const PROVENANCE_LABEL: Record<DataProvenance, string> = {
  user_entered: 'User entered',
  ocr_extracted: 'OCR extracted',
  retrieved_evidence: 'Retrieved evidence',
  unavailable: 'Unavailable',
};

function ProvenanceTag({provenance}: {provenance: DataProvenance}) {
  return (
    <span
      className={`font-body text-[11.5px] ${
        provenance === 'unavailable' ? 'text-[#78656E]/80 italic' : 'font-medium text-[#B85C7C]'
      }`}
    >
      {PROVENANCE_LABEL[provenance]}
    </span>
  );
}

interface EditableFieldProps {
  id: string;
  label: string;
  entry: FieldEntry;
  placeholder?: string;
  helper?: string;
  multiline?: boolean;
  onChange: (value: string) => void;
  disabled: boolean;
}

function EditableField({
  id,
  label,
  entry,
  placeholder = 'Unavailable — enter if known',
  helper,
  multiline = false,
  onChange,
  disabled,
}: EditableFieldProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="font-body text-[13px] font-medium text-[#251C21]">
          {label}
        </label>
        <ProvenanceTag provenance={entry.provenance} />
      </div>

      {multiline ? (
        <textarea
          id={id}
          rows={3}
          value={entry.value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1.5 w-full resize-y rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 py-2.5 font-body text-[13.5px] leading-relaxed text-[#251C21] placeholder:text-[#78656E]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:opacity-60"
        />
      ) : (
        <input
          id={id}
          type="text"
          value={entry.value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="mt-1.5 h-10 w-full rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-3.5 font-body text-[13.5px] text-[#251C21] placeholder:text-[#78656E]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:opacity-60"
        />
      )}

      {helper && (
        <p className="mt-1 font-body text-[12px] leading-relaxed text-[#78656E]">{helper}</p>
      )}
    </div>
  );
}

/**
 * Editable post-scan review panel displaying extracted product identity,
 * claim text, packaging details, prices/offers, and missing fields clearly
 * marked as unavailable with source provenance labels.
 */
export function ExtractedInfoPanel({
  info,
  onUpdateField,
  onBackToScan,
  disabled = false,
}: ExtractedInfoPanelProps) {
  const metrics = computePromotionMetrics(info);
  const foodRelevant = isFoodCategory(info.category.value);
  const missingBarcodeOrFssai =
    !info.barcode.value.trim() || (foodRelevant && !info.fssaiLicence.value.trim());

  return (
    <div className="space-y-7">
      <div className="flex flex-col items-start justify-between gap-3 border-b border-[#E5D5DA] pb-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-editorial text-[1.5rem] font-medium text-[#251C21]">
            Extracted Information
          </h2>
          <p className="mt-1 font-body text-[13.5px] text-[#78656E]">
            Review and correct any details below before continuing. Missing fields remain marked as
            unavailable.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToScan}
          disabled={disabled}
          className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#E5D5DA] bg-[#F8F4EE] px-3.5 py-1.5 font-body text-[13px] font-medium text-[#681332] transition-colors hover:border-[#681332]/40 hover:bg-[#EED6DF]/40"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Edit scan input</span>
        </button>
      </div>

      {/* Primary Advertised Claim */}
      <EditableField
        id="extracted-claim-text"
        label="Advertised claim"
        entry={info.claimText}
        multiline
        placeholder="Enter the advertisement or product claim text"
        onChange={(value) => onUpdateField('claimText', value)}
        disabled={disabled}
      />

      {/* Product Identity */}
      <section className="space-y-4 border-t border-[#E5D5DA]/80 pt-6">
        <h3 className="font-editorial text-[1.15rem] font-medium text-[#251C21]">
          Product Identity
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <EditableField
            id="extracted-product-name"
            label="Product name"
            entry={info.productName}
            onChange={(value) => onUpdateField('productName', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-brand"
            label="Brand"
            entry={info.brand}
            onChange={(value) => onUpdateField('brand', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-category"
            label="Product category"
            entry={info.category}
            onChange={(value) => onUpdateField('category', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-variant"
            label="Variant"
            entry={info.variant}
            onChange={(value) => onUpdateField('variant', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-quantity"
            label="Quantity"
            entry={info.quantity}
            onChange={(value) => onUpdateField('quantity', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-manufacturer"
            label="Manufacturer"
            entry={info.manufacturer}
            onChange={(value) => onUpdateField('manufacturer', value)}
            disabled={disabled}
          />
        </div>
      </section>

      {/* Packaging & Regulatory Details */}
      <section className="space-y-4 border-t border-[#E5D5DA]/80 pt-6">
        <h3 className="font-editorial text-[1.15rem] font-medium text-[#251C21]">
          Packaging &amp; Regulatory Details
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <EditableField
            id="extracted-ingredients"
            label="Ingredients"
            entry={info.ingredients}
            multiline
            onChange={(value) => onUpdateField('ingredients', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-nutrition"
            label="Nutrition information"
            entry={info.nutrition}
            multiline
            onChange={(value) => onUpdateField('nutrition', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-barcode"
            label="Barcode"
            entry={info.barcode}
            helper="Barcode format validation checks structure only and does not prove authenticity."
            onChange={(value) => onUpdateField('barcode', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-fssai"
            label={
              foodRelevant
                ? 'FSSAI licence number'
                : 'FSSAI licence number (food products only)'
            }
            entry={info.fssaiLicence}
            helper={
              foodRelevant
                ? 'Applies to packaged food and beverage products.'
                : 'Not required for non-food products unless the item falls under food regulations.'
            }
            onChange={(value) => onUpdateField('fssaiLicence', value)}
            disabled={disabled}
          />
        </div>

        {missingBarcodeOrFssai && (
          <p className="font-body text-[12.5px] leading-relaxed text-[#78656E]">
            When barcode or FSSAI details are unavailable, product identity can still be reviewed
            using available product name, brand, variant, and manufacturer details.
          </p>
        )}
      </section>

      {/* Advertised Price & Offer */}
      <section className="space-y-4 border-t border-[#E5D5DA]/80 pt-6">
        <h3 className="font-editorial text-[1.15rem] font-medium text-[#251C21]">
          Price &amp; Offer Details
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <EditableField
            id="extracted-original-price"
            label="Original price"
            entry={info.originalPrice}
            placeholder="Unavailable"
            onChange={(value) => onUpdateField('originalPrice', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-offer-price"
            label="Offer price"
            entry={info.offerPrice}
            placeholder="Unavailable"
            onChange={(value) => onUpdateField('offerPrice', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-buy-qty"
            label="Buy X qty"
            entry={info.buyQuantity}
            placeholder="Unavailable"
            onChange={(value) => onUpdateField('buyQuantity', value)}
            disabled={disabled}
          />
          <EditableField
            id="extracted-get-qty"
            label="Get Y free"
            entry={info.getQuantity}
            placeholder="Unavailable"
            onChange={(value) => onUpdateField('getQuantity', value)}
            disabled={disabled}
          />
        </div>

        {(metrics.discountPercent !== null || metrics.effectiveCostPerItem !== null) && (
          <p className="font-body text-[13px] text-[#5C4A52] tabular-nums">
            {metrics.discountPercent !== null && (
              <span>
                Calculated discount: <strong className="text-[#681332]">{metrics.discountPercent}%</strong>
              </span>
            )}
            {metrics.discountPercent !== null && metrics.effectiveCostPerItem !== null && (
              <span className="mx-2 text-[#E5D5DA]" aria-hidden="true">
                ·
              </span>
            )}
            {metrics.effectiveCostPerItem !== null && (
              <span>
                Effective cost per item:{' '}
                <strong className="text-[#681332]">{metrics.effectiveCostPerItem}</strong>
              </span>
            )}
          </p>
        )}
      </section>
    </div>
  );
}
