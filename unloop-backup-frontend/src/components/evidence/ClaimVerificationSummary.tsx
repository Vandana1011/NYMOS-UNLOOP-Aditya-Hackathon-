import {useLanguage} from '@/src/context/LanguageContext';

interface ClaimVerificationSummaryProps {
  supported: number;
  needsVerification: number;
  likelyMisleading: number;
  hasAnalysis: boolean;
}

/**
 * Three concise summary cards showing counts strictly derived from actual
 * backend claim_analysis results. Never fabricates multi-claim counts.
 */
export function ClaimVerificationSummary({
  supported,
  needsVerification,
  likelyMisleading,
  hasAnalysis,
}: ClaimVerificationSummaryProps) {
  const {t} = useLanguage();

  const cards = [
    {
      key: 'supported',
      label: t.evidenceLookup.summary.supported,
      count: hasAnalysis ? supported : null,
      accentClass: 'border-t-[#681332]',
      numberClass: 'text-[#681332]',
    },
    {
      key: 'needsVerification',
      label: t.evidenceLookup.summary.needsVerification,
      count: hasAnalysis ? needsVerification : null,
      accentClass: 'border-t-[#B85C7C]',
      numberClass: 'text-[#251C21]',
    },
    {
      key: 'likelyMisleading',
      label: t.evidenceLookup.summary.likelyMisleading,
      count: hasAnalysis ? likelyMisleading : null,
      accentClass: 'border-t-[#8C1D40]',
      numberClass: 'text-[#8C1D40]',
    },
  ];

  return (
    <section aria-label="Claim verification overview" className="space-y-2.5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.key}
            className={`rounded-xl border border-[#E5D5DA] border-t-2 ${card.accentClass} bg-[#FFFCF9] px-5 py-5`}
          >
            <p className="font-body text-[13px] font-medium text-[#78656E]">{card.label}</p>
            <p
              className={`mt-2 font-editorial text-[2.1rem] font-medium leading-none tabular-nums ${card.numberClass}`}
            >
              {card.count !== null ? card.count : '—'}
            </p>
          </div>
        ))}
      </div>

      <p className="font-body text-[12.5px] leading-relaxed text-[#78656E]">
        {t.evidenceLookup.singleClaimNote}
      </p>
    </section>
  );
}
