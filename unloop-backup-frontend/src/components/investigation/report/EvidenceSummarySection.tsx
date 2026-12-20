import {ExternalLink} from 'lucide-react';
import {isValidHttpUrl} from '@/src/services/apiClient';
import type {EvidenceSourceItem} from '@/src/types/investigation';

interface EvidenceSummarySectionProps {
  state: 'available' | 'no_evidence_found' | 'source_unavailable';
  items: EvidenceSourceItem[];
}

/**
 * Report Section 5 — Evidence Summary.
 * Distinguishes no evidence found from source unavailable, validates external links,
 * and clarifies that semantic similarity is not proof.
 */
export function EvidenceSummarySection({state, items}: EvidenceSummarySectionProps) {
  return (
    <section
      aria-labelledby="report-evidence-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-evidence-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        5. Evidence Summary
      </h2>
      <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#78656E]">
        Semantic similarity between a claim and a document does not constitute proof. Review source
        authority, publication context, and verification status directly.
      </p>

      {state === 'available' && items.length > 0 && (
        <ul className="mt-5 divide-y divide-[#E5D5DA]/80">
          {items.map((item, idx) => {
            const safeUrl = item.url && isValidHttpUrl(item.url) ? item.url : null;
            return (
              <li key={`${item.title}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-body text-[14.5px] font-semibold text-[#251C21]">
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#681332] hover:underline"
                      >
                        <span>{item.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      item.title
                    )}
                  </h3>
                  {item.verificationStatus && (
                    <span className="font-body text-[12px] font-medium text-[#B85C7C]">
                      {item.verificationStatus}
                    </span>
                  )}
                </div>

                <p className="mt-1 font-body text-[12.5px] text-[#78656E] tabular-nums">
                  {item.authority ?? 'Authority unavailable'}
                  {item.pageNumber !== undefined && (
                    <>
                      <span className="mx-1.5 text-[#E5D5DA]" aria-hidden="true">
                        ·
                      </span>
                      Page {item.pageNumber}
                    </>
                  )}
                </p>

                {item.excerpt && (
                  <p className="mt-2 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
                    {item.excerpt}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {state === 'no_evidence_found' && (
        <div className="mt-5 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/70 p-4 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
          <p className="font-medium text-[#251C21]">No supporting evidence found.</p>
          <p className="mt-1">
            No matching documentation was returned for this claim. Consider contacting the company
            directly to request verifiable documentation or test reports before deciding.
          </p>
        </div>
      )}

      {state === 'source_unavailable' && (
        <p className="mt-5 font-body text-[14px] text-[#78656E] italic">
          Evidence source unavailable — no retrieval response has been received from the backend
          yet.
        </p>
      )}
    </section>
  );
}
