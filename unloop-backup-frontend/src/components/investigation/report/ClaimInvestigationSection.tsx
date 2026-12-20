import type {ClaimItemReport} from '@/src/types/investigation';

interface ClaimInvestigationSectionProps {
  claims: ClaimItemReport[];
}

/**
 * Report Section 4 — Product Claim Investigation.
 * Notes explicitly that the current endpoint analyses one claim_text per request.
 */
export function ClaimInvestigationSection({claims}: ClaimInvestigationSectionProps) {
  return (
    <section
      aria-labelledby="report-claim-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-claim-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        4. Product Claim Investigation
      </h2>
      <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#78656E]">
        The current <code className="text-[12px]">POST /intelligence/analyze</code> endpoint
        evaluates one <code className="text-[12px]">claim_text</code> per request. Additional
        claims require separate confirmed backend requests.
      </p>

      {claims.length === 0 ? (
        <p className="mt-5 font-body text-[14px] text-[#78656E] italic">
          No analysed claim data is available yet.
        </p>
      ) : (
        <div className="mt-6 space-y-5">
          {claims.map((claim, index) => (
            <article key={`${claim.claimText}-${index}`} className="border-t border-[#E5D5DA] pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-editorial text-[1.15rem] text-[#251C21]">
                  “{claim.claimText}”
                </p>
                <span
                  className={`font-body text-[12.5px] font-semibold ${
                    claim.classification === 'Likely misleading'
                      ? 'text-[#8C1D40]'
                      : claim.classification === 'Needs verification'
                        ? 'text-[#B85C7C]'
                        : claim.classification === 'Supported by evidence'
                          ? 'text-[#251C21]'
                          : 'text-[#78656E]'
                  }`}
                >
                  {claim.classification}
                </span>
              </div>

              {claim.explanation && (
                <p className="mt-2.5 font-body text-[14px] leading-relaxed text-[#5C4A52]">
                  {claim.explanation}
                </p>
              )}

              {claim.missingInformation.length > 0 && (
                <div className="mt-3">
                  <p className="font-body text-[12.5px] font-semibold text-[#251C21]">
                    Missing information
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 font-body text-[13px] text-[#5C4A52]">
                    {claim.missingInformation.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {claim.contradictions.length > 0 && (
                <div className="mt-3">
                  <p className="font-body text-[12.5px] font-semibold text-[#8C1D40]">
                    Contradictions
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 font-body text-[13px] text-[#5C4A52]">
                    {claim.contradictions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {claim.recommendedActions.length > 0 && (
                <div className="mt-3">
                  <p className="font-body text-[12.5px] font-semibold text-[#251C21]">
                    Recommended actions
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 font-body text-[13px] text-[#5C4A52]">
                    {claim.recommendedActions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
