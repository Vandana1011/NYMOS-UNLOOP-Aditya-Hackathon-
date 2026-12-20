import {ChevronDown, ChevronUp} from 'lucide-react';
import {PriceAnchorEvidence} from '@/src/components/persuasion/PriceAnchorEvidence';
import {PsychologicalExplanation} from '@/src/components/persuasion/PsychologicalExplanation';
import {useLanguage} from '@/src/context/LanguageContext';
import type {
  PersuasionTechniqueDetail,
  PersuasionTechniqueStatus,
  PriceAnchorEvidenceModel,
} from '@/src/types/persuasion';
import {TECHNIQUE_HIGHLIGHT_STYLE} from '@/src/utils/persuasionViewModel';

interface PersuasionTechniqueCardProps {
  technique: PersuasionTechniqueDetail;
  isExpanded: boolean;
  onToggle: () => void;
  priceAnchor?: PriceAnchorEvidenceModel;
}

const STATUS_STYLE: Record<PersuasionTechniqueStatus, string> = {
  detected: 'font-semibold text-[#681332]',
  not_detected: 'text-[#78656E]',
  needs_review: 'font-medium text-[#8C1D40]',
  needs_verification: 'font-medium text-[#B85C7C]',
  unavailable: 'text-[#78656E] italic',
};

/**
 * Expandable analysis card for one of the six UNLOOP persuasion techniques.
 * Clearly separates backend findings from general consumer education.
 */
export function PersuasionTechniqueCard({
  technique,
  isExpanded,
  onToggle,
  priceAnchor,
}: PersuasionTechniqueCardProps) {
  const {t} = useLanguage();
  const swatch = TECHNIQUE_HIGHLIGHT_STYLE[technique.key].swatch;
  const panelId = `technique-panel-${technique.key}`;

  return (
    <article
      id={`technique-card-${technique.key}`}
      className={`rounded-xl border bg-[#FFFCF9] transition-colors motion-reduce:transition-none ${
        isExpanded ? 'border-[#681332]/45' : 'border-[#E5D5DA]'
      }`}
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={onToggle}
        className="flex w-full cursor-pointer items-start justify-between gap-3 p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#681332]"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-block h-2.5 w-2.5 rounded-sm ${swatch}`} aria-hidden="true" />
            <h3 className="font-editorial text-[1.25rem] font-medium leading-tight text-[#251C21]">
              {technique.label}
            </h3>
          </div>
          <p className="font-body text-[13px] leading-relaxed text-[#78656E]">
            {technique.shortDescription}
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5 pt-0.5">
          <span className={`font-body text-[12px] ${STATUS_STYLE[technique.status]}`}>
            {t.psychologicalBehaviour.status[technique.status]}
          </span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-[#78656E]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#78656E]" aria-hidden="true" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div id={panelId} className="space-y-4 border-t border-[#E5D5DA]/80 px-5 pb-5 pt-4">
          {/* Backend analysis finding */}
          <div className="space-y-2.5 font-body text-[13px]">
            <p className="text-[11.5px] font-semibold text-[#681332]">
              {t.psychologicalBehaviour.backendFindingLabel}
            </p>

            {technique.explanation ? (
              <p className="leading-relaxed text-[#251C21]">{technique.explanation}</p>
            ) : (
              <p className="text-[#78656E] italic">
                No backend explanation was returned for this technique.
              </p>
            )}

            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <dt className="text-[#78656E]">Detection method</dt>
                <dd className="mt-0.5 text-[#251C21]">
                  {technique.backendMethod ?? technique.documentedMethod}
                </dd>
              </div>
              {technique.scoreContribution !== null && (
                <div>
                  <dt className="text-[#78656E]">Score contribution</dt>
                  <dd className="mt-0.5 font-medium text-[#251C21] tabular-nums">
                    {technique.scoreContribution}
                  </dd>
                </div>
              )}
            </dl>

            {technique.triggers.length > 0 && (
              <div>
                <p className="text-[#78656E]">Exact detected phrases</p>
                <p className="mt-0.5 text-[#251C21]">
                  {technique.triggers.map((tr) => `“${tr.text}”`).join(', ')}
                </p>
              </div>
            )}

            {technique.relevantEvidence.length > 0 && (
              <div>
                <p className="text-[#78656E]">Relevant evidence</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#5C4A52]">
                  {technique.relevantEvidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {technique.missingInformation.length > 0 && (
              <div>
                <p className="text-[#78656E]">Missing information</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#5C4A52]">
                  {technique.missingInformation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {technique.pendingNote && (
              <p className="rounded-md border border-[#E5D5DA] bg-[#EED6DF]/25 px-3 py-2 text-[12.5px] text-[#5C4A52]">
                {technique.pendingNote}
              </p>
            )}
          </div>

          {technique.key === 'fake_discount' && priceAnchor && (
            <PriceAnchorEvidence evidence={priceAnchor} />
          )}

          {/* Neutral educational explanation kept clearly distinct */}
          <PsychologicalExplanation text={technique.psychologicalContext} />
        </div>
      )}
    </article>
  );
}
