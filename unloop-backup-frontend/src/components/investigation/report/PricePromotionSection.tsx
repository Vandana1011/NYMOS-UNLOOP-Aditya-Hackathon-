import {computePromotionMetrics} from '@/src/services/extractionAdapter';
import type {ExtractedInvestigationInfo} from '@/src/types/investigation';

interface PricePromotionSectionProps {
  extracted: ExtractedInvestigationInfo;
  historicalPriceStatus: 'available' | 'unavailable';
  historicalPriceSummary: string | null;
  countdownStatus: 'available' | 'unavailable';
  visualAnchorStatus: 'available' | 'unavailable';
}

function MetricRow({label, value}: {label: string; value: string}) {
  return (
    <div className="border-b border-[#E5D5DA]/60 py-2.5 last:border-b-0">
      <dt className="font-body text-[12.5px] text-[#78656E]">{label}</dt>
      <dd className="mt-0.5 font-body text-[14px] font-medium text-[#251C21] tabular-nums">
        {value}
      </dd>
    </div>
  );
}

/**
 * Report Section 6 — Price and Promotion Intelligence.
 * Performs only deterministic arithmetic on supplied values and marks unavailable
 * historical price, countdown, and visual-anchor analyses explicitly.
 */
export function PricePromotionSection({
  extracted,
  historicalPriceStatus,
  historicalPriceSummary,
  countdownStatus,
  visualAnchorStatus,
}: PricePromotionSectionProps) {
  const metrics = computePromotionMetrics(extracted);

  const buyX = extracted.buyQuantity.value.trim();
  const getY = extracted.getQuantity.value.trim();
  const offerPromo =
    buyX && getY && getY !== '0'
      ? `Buy ${buyX} Get ${getY}`
      : 'Unavailable';

  return (
    <section
      aria-labelledby="report-price-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-price-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        6. Price and Promotion Intelligence
      </h2>
      <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#78656E]">
        Discount percentage and effective cost per item are computed deterministically from supplied
        values. Historical price verification requires comparable product history and sufficient
        evidence.
      </p>

      <dl className="mt-5 grid grid-cols-1 gap-x-8 md:grid-cols-2">
        <div>
          <MetricRow
            label="Advertised original price"
            value={extracted.originalPrice.value.trim() || 'Unavailable'}
          />
          <MetricRow
            label="Offer price"
            value={extracted.offerPrice.value.trim() || 'Unavailable'}
          />
          <MetricRow
            label="Discount percentage"
            value={metrics.discountPercent !== null ? `${metrics.discountPercent}%` : 'Unavailable'}
          />
          <MetricRow label="Buy X Get Y promotion" value={offerPromo} />
        </div>
        <div>
          <MetricRow
            label="Effective cost per item"
            value={
              metrics.effectiveCostPerItem !== null
                ? String(metrics.effectiveCostPerItem)
                : 'Unavailable'
            }
          />
          <MetricRow
            label="Historical price comparison"
            value={
              historicalPriceStatus === 'available' && historicalPriceSummary
                ? historicalPriceSummary
                : 'Unavailable (adapter not connected)'
            }
          />
          <MetricRow
            label="Countdown observations"
            value={
              countdownStatus === 'available' && extracted.countdownObserved.value.trim()
                ? extracted.countdownObserved.value.trim()
                : 'Unavailable (adapter not connected)'
            }
          />
          <MetricRow
            label="Claim-vs-anchor discrepancies"
            value={
              visualAnchorStatus === 'available'
                ? 'Returned by backend'
                : 'Unavailable (adapter not connected)'
            }
          />
        </div>
      </dl>
    </section>
  );
}
