import type {ClaimHerdSummary} from '@/src/types/investigation';

interface ClaimHerdSectionProps {
  claimHerd: ClaimHerdSummary;
}

/**
 * Report Section 7 — Claim Herd Summary.
 * Displays actual repeated-claim results strictly scoped to the submitted batch.
 */
export function ClaimHerdSection({claimHerd}: ClaimHerdSectionProps) {
  return (
    <section
      aria-labelledby="report-herd-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-herd-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        7. Claim Herd Summary
      </h2>
      <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#78656E]">
        Covers the submitted batch only. This result does not represent persistent cross-platform
        surveillance or imply shared sponsorship.
      </p>

      {claimHerd.status === 'unavailable' ? (
        <p className="mt-5 font-body text-[14px] text-[#78656E] italic">
          Claim herd batch results are unavailable from the backend response.
        </p>
      ) : (
        <div className="mt-5 space-y-3 font-body text-[14px] text-[#251C21]">
          <div className="flex flex-wrap gap-6 tabular-nums">
            <p>
              <span className="text-[#78656E]">Submitted batch size: </span>
              <strong>{claimHerd.batchSize ?? 'Unavailable'}</strong>
            </p>
            <p>
              <span className="text-[#78656E]">Repeated claims: </span>
              <strong>{claimHerd.repeatedClaimsCount ?? 'Unavailable'}</strong>
            </p>
          </div>
          {claimHerd.summaryText && (
            <p className="text-[13.5px] text-[#5C4A52]">{claimHerd.summaryText}</p>
          )}
          {claimHerd.items.length > 0 && (
            <ul className="divide-y divide-[#E5D5DA]/70 border-t border-[#E5D5DA]">
              {claimHerd.items.map((item, idx) => (
                <li key={`${item.label}-${idx}`} className="flex justify-between gap-4 py-2.5 text-[13.5px]">
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="text-[#681332] font-medium tabular-nums">{item.count}×</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
