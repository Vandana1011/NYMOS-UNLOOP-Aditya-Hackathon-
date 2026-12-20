import {AlertCircle, CheckCircle2, HelpCircle, Scale} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {ClaimEvidenceItem, EvidenceAssessmentState} from '@/src/types/evidence';

interface ClaimEvidenceCardProps {
  claim: ClaimEvidenceItem;
}

const STATE_STYLE: Record<EvidenceAssessmentState, string> = {
  supports_claim: 'text-[#681332] font-semibold',
  contradicts_claim: 'text-[#8C1D40] font-semibold',
  insufficient_information: 'text-[#5C4A52] font-medium',
  conflicting_evidence: 'text-[#8C1D40] font-medium',
  no_evidence_found: 'text-[#78656E] font-medium',
  source_unavailable: 'text-[#78656E] italic',
  identity_mismatch: 'text-[#8C1D40] font-medium',
  applicability_uncertain: 'text-[#B85C7C] font-medium',
};

function StateIcon({state}: {state: EvidenceAssessmentState}) {
  switch (state) {
    case 'supports_claim':
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />;
    case 'contradicts_claim':
    case 'conflicting_evidence':
    case 'identity_mismatch':
      return <AlertCircle className="h-4 w-4 shrink-0 text-[#8C1D40]" aria-hidden="true" />;
    case 'applicability_uncertain':
      return <Scale className="h-4 w-4 shrink-0 text-[#B85C7C]" aria-hidden="true" />;
    default:
      return <HelpCircle className="h-4 w-4 shrink-0 text-[#78656E]" aria-hidden="true" />;
  }
}

/**
 * Detailed Claim Evidence Card displaying only backend-supplied fields,
 * human-readable reason codes, and clear distinction among all eight
 * verification / evidence assessment states.
 */
export function ClaimEvidenceCard({claim}: ClaimEvidenceCardProps) {
  const {t} = useLanguage();
  const stateLabel = t.evidenceLookup.states[claim.assessmentState];

  return (
    <article className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5D5DA]/80 pb-4">
        <div className="min-w-0 flex-1">
          {claim.claimType && (
            <p className="font-body text-[12px] font-medium text-[#B85C7C]">{claim.claimType}</p>
          )}
          <blockquote className="mt-1 font-editorial text-[1.25rem] sm:text-[1.4rem] font-medium leading-snug text-[#251C21] break-words">
            “{claim.claimText}”
          </blockquote>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
          <StateIcon state={claim.assessmentState} />
          <span className={`font-body text-[13px] ${STATE_STYLE[claim.assessmentState]}`}>
            {stateLabel}
          </span>
        </div>
      </div>

      {/* Status metadata */}
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 font-body text-[13px]">
        {claim.claimStatus && (
          <div>
            <dt className="text-[#78656E]">Claim status</dt>
            <dd className="mt-0.5 font-medium text-[#251C21]">{claim.claimStatus}</dd>
          </div>
        )}
        {claim.verificationStatus && (
          <div>
            <dt className="text-[#78656E]">Verification status</dt>
            <dd className="mt-0.5 font-medium text-[#251C21]">{claim.verificationStatus}</dd>
          </div>
        )}
        {(claim.reasonLabel || claim.reasonCode) && (
          <div className="sm:col-span-2 lg:col-span-1">
            <dt className="text-[#78656E]">Reason</dt>
            <dd className="mt-0.5 text-[#251C21]">
              {claim.reasonLabel}
              {claim.reasonCode && (
                <span className="ml-1.5 font-mono text-[11.5px] text-[#78656E]">
                  ({claim.reasonCode})
                </span>
              )}
            </dd>
          </div>
        )}
      </dl>

      {claim.explanation && (
        <p className="font-body text-[14px] leading-relaxed text-[#5C4A52]">{claim.explanation}</p>
      )}

      {claim.assessmentState === 'no_evidence_found' && (
        <p className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-3 font-body text-[13px] text-[#5C4A52]">
          {t.evidenceLookup.noEvidenceGuidance}
        </p>
      )}

      {claim.assessmentState === 'source_unavailable' && (
        <p className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-3 font-body text-[13px] text-[#5C4A52] italic">
          {t.evidenceLookup.sourceUnavailableGuidance}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 border-t border-[#E5D5DA]/70 pt-4 sm:grid-cols-2">
        {claim.supportingEvidenceRefs.length > 0 && (
          <div>
            <h4 className="font-body text-[12.5px] font-semibold text-[#251C21]">
              Supporting evidence references
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
              {claim.supportingEvidenceRefs.map((ref) => (
                <li key={ref} className="break-words">
                  {ref}
                </li>
              ))}
            </ul>
          </div>
        )}

        {claim.contradictions.length > 0 && (
          <div>
            <h4 className="font-body text-[12.5px] font-semibold text-[#8C1D40]">
              Contradictions
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
              {claim.contradictions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {claim.missingInformation.length > 0 && (
          <div>
            <h4 className="font-body text-[12.5px] font-semibold text-[#251C21]">
              Missing information
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
              {claim.missingInformation.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {claim.recommendedActions.length > 0 && (
          <div>
            <h4 className="font-body text-[12.5px] font-semibold text-[#681332]">
              Recommended actions
            </h4>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 font-body text-[13px] text-[#5C4A52]">
              {claim.recommendedActions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="font-body text-[12px] text-[#78656E] italic">
        Missing or unavailable evidence does not prove that an advertised claim is false.
      </p>
    </article>
  );
}
