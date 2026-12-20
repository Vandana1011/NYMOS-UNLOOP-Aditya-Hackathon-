import {useLanguage} from '@/src/context/LanguageContext';
import type {InfluenceNetworkSummaryMetrics} from '@/src/types/influenceNetwork';

interface ClaimHerdSummaryProps {
  summary: InfluenceNetworkSummaryMetrics;
  hasClaimHerdData: boolean;
}

/**
 * Displays the 5 confirmed Claim Herd batch summary metrics.
 * Group counts derive strictly from returned claim groups.
 * Never presents records_received as the number of unique advertisements.
 */
export function ClaimHerdSummary({summary, hasClaimHerdData}: ClaimHerdSummaryProps) {
  const {t} = useLanguage();

  const cards = [
    {
      label: t.influenceNetwork.summary.submitted,
      value: hasClaimHerdData ? summary.recordsReceived : null,
      emphasis: false,
    },
    {
      label: t.influenceNetwork.summary.eligible,
      value: hasClaimHerdData ? summary.recordsEligible : null,
      emphasis: false,
    },
    {
      label: t.influenceNetwork.summary.excluded,
      value: hasClaimHerdData ? summary.recordsExcluded : null,
      emphasis: false,
    },
    {
      label: t.influenceNetwork.summary.totalGroups,
      value: hasClaimHerdData ? summary.totalClaimGroups : null,
      emphasis: false,
    },
    {
      label: t.influenceNetwork.summary.repeatedGroups,
      value: hasClaimHerdData ? summary.repeatedClaimGroups : null,
      emphasis: true,
    },
  ];

  return (
    <section aria-labelledby="claim-herd-summary-heading" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="claim-herd-summary-heading"
          className="font-editorial text-[1.45rem] font-medium text-[#251C21]"
        >
          Claim Herd Summary
        </h2>
        <p className="font-body text-[12.5px] text-[#78656E]">
          {t.influenceNetwork.summary.notUniqueNote}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl border p-4 sm:p-5 transition-colors ${
              card.emphasis
                ? 'col-span-2 sm:col-span-1 border-[#B85C7C]/45 bg-[#EED6DF]/25'
                : 'border-[#E5D5DA] bg-[#FFFCF9]'
            }`}
          >
            <dt className="font-body text-[12.5px] leading-snug text-[#78656E]">
              {card.label}
            </dt>
            <dd
              className={`mt-2 font-body text-[1.75rem] font-semibold leading-none lining-nums tabular-nums ${
                card.emphasis ? 'text-[#681332]' : 'text-[#251C21]'
              }`}
            >
              {card.value !== null && card.value !== undefined ? card.value : '—'}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
