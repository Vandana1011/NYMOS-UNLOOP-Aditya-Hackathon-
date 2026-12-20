import {useLanguage} from '@/src/context/LanguageContext';
import type {PriceAnchorEvidenceModel} from '@/src/types/persuasion';

interface PriceAnchorEvidenceProps {
  evidence: PriceAnchorEvidenceModel;
}

/**
 * Dedicated price and visual-anchor evidence panel rendered inside the
 * Fake Discount card. Never confirms a fake discount without comparable
 * historical price observations and dates.
 */
export function PriceAnchorEvidence({evidence}: PriceAnchorEvidenceProps) {
  const {t} = useLanguage();

  return (
    <div className="space-y-3 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/70 p-4 font-body text-[13px]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-semibold text-[#251C21]">
          {t.psychologicalBehaviour.priceEvidenceHeading}
        </h4>
        <span className="text-[12px] font-medium text-[#B85C7C]">
          {evidence.verificationStatus === 'verified'
            ? 'Verified against price history'
            : evidence.verificationStatus === 'insufficient_history'
              ? 'Insufficient history'
              : 'Pending adapter integration'}
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-[#78656E]">Advertised original price</dt>
          <dd className="mt-0.5 font-medium text-[#251C21] tabular-nums">
            {evidence.advertisedOriginalPrice ?? (
              <span className="font-normal text-[#78656E] italic">Unavailable</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[#78656E]">Offer price</dt>
          <dd className="mt-0.5 font-medium text-[#251C21] tabular-nums">
            {evidence.offerPrice ?? (
              <span className="font-normal text-[#78656E] italic">Unavailable</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[#78656E]">Strikethrough price evidence</dt>
          <dd className="mt-0.5 text-[#5C4A52]">
            {evidence.strikethroughEvidence ?? (
              <span className="text-[#78656E] italic">Unavailable</span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[#78656E]">Countdown observation</dt>
          <dd className="mt-0.5 text-[#5C4A52]">
            {evidence.countdownObservation ?? (
              <span className="text-[#78656E] italic">Unavailable</span>
            )}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-[#78656E]">Visual anchor discrepancy</dt>
          <dd className="mt-0.5 text-[#5C4A52]">
            {evidence.visualAnchorDiscrepancy ?? (
              <span className="text-[#78656E] italic">Unavailable</span>
            )}
          </dd>
        </div>
      </dl>

      {evidence.comparableHistoricalPrices.length > 0 ? (
        <div className="border-t border-[#E5D5DA]/80 pt-3">
          <p className="text-[12px] font-semibold text-[#251C21]">
            Comparable historical prices &amp; observation dates
          </p>
          <ul className="mt-1.5 divide-y divide-[#E5D5DA]/60 text-[12.5px] tabular-nums">
            {evidence.comparableHistoricalPrices.map((obs, idx) => (
              <li key={`${obs.date}-${idx}`} className="flex justify-between gap-3 py-1.5">
                <span className="text-[#5C4A52]">
                  {obs.date}
                  {obs.source ? ` · ${obs.source}` : ''}
                </span>
                <span className="font-medium text-[#251C21]">{obs.price}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-[12px] leading-relaxed text-[#78656E] italic">
          Comparable historical price records are not yet supplied to POST /intelligence/analyze.
          A discount is never confirmed as fake without sufficient comparable price history.
        </p>
      )}
    </div>
  );
}
