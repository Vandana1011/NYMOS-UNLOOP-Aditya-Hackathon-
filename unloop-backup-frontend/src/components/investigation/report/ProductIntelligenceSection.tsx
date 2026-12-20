import type {
  DataProvenance,
  ExtractedInvestigationInfo,
  FieldEntry,
  ProductIdentityComparison,
} from '@/src/types/investigation';

interface ProductIntelligenceSectionProps {
  extracted: ExtractedInvestigationInfo;
  identityComparison: ProductIdentityComparison | null;
}

const PROVENANCE_TEXT: Record<DataProvenance, string> = {
  user_entered: 'User entered',
  ocr_extracted: 'OCR extracted',
  retrieved_evidence: 'Retrieved evidence',
  unavailable: 'Unavailable',
};

function DetailRow({label, entry}: {label: string; entry: FieldEntry}) {
  const hasValue = entry.value.trim().length > 0;
  return (
    <div className="border-b border-[#E5D5DA]/60 py-3 last:border-b-0">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <dt className="font-body text-[12.5px] font-medium text-[#78656E]">{label}</dt>
        <span className="font-body text-[11.5px] text-[#B85C7C]">
          {hasValue ? PROVENANCE_TEXT[entry.provenance] : 'Unavailable'}
        </span>
      </div>
      <dd className="mt-1 font-body text-[14px] leading-relaxed text-[#251C21]">
        {hasValue ? entry.value : <span className="text-[#78656E] italic">Unavailable</span>}
      </dd>
    </div>
  );
}

/**
 * Report Section 1 — Product Intelligence.
 * Displays extracted details with provenance labels, missing fields marked unavailable,
 * and backend product identity comparison (distinguished from authenticity verification).
 */
export function ProductIntelligenceSection({
  extracted,
  identityComparison,
}: ProductIntelligenceSectionProps) {
  return (
    <section
      aria-labelledby="report-product-intelligence-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-product-intelligence-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        1. Product Intelligence
      </h2>
      <p className="mt-1.5 font-body text-[13.5px] leading-relaxed text-[#78656E]">
        Product identity comparison checks whether submitted fields align across records and is
        distinct from product authenticity verification.
      </p>

      <dl className="mt-5 grid grid-cols-1 gap-x-8 md:grid-cols-2">
        <div>
          <DetailRow label="Product name" entry={extracted.productName} />
          <DetailRow label="Brand" entry={extracted.brand} />
          <DetailRow label="Category" entry={extracted.category} />
          <DetailRow label="Variant" entry={extracted.variant} />
          <DetailRow label="Quantity" entry={extracted.quantity} />
        </div>
        <div>
          <DetailRow label="Manufacturer" entry={extracted.manufacturer} />
          <DetailRow label="Ingredients" entry={extracted.ingredients} />
          <DetailRow label="Nutrition information" entry={extracted.nutrition} />
          <DetailRow label="Barcode" entry={extracted.barcode} />
          <DetailRow label="FSSAI licence number" entry={extracted.fssaiLicence} />
        </div>
      </dl>

      <div className="mt-6 border-t border-[#E5D5DA] pt-5">
        <h3 className="font-body text-[13.5px] font-semibold text-[#251C21]">
          Identity comparison
        </h3>
        {identityComparison ? (
          <div className="mt-3 space-y-3 font-body text-[13.5px] text-[#5C4A52]">
            {identityComparison.matchingFields.length > 0 && (
              <p>
                <span className="font-medium text-[#251C21]">Matching fields: </span>
                {identityComparison.matchingFields.join(' · ')}
              </p>
            )}
            {identityComparison.discrepancies.length > 0 && (
              <p>
                <span className="font-medium text-[#681332]">Discrepancies: </span>
                {identityComparison.discrepancies.join(' · ')}
              </p>
            )}
            {identityComparison.note && <p className="text-[#78656E]">{identityComparison.note}</p>}
          </div>
        ) : (
          <p className="mt-2 font-body text-[13.5px] text-[#78656E] italic">
            Product identity comparison unavailable from backend response.
          </p>
        )}
      </div>
    </section>
  );
}
