import type {ReactNode} from 'react';
import type {
  PersuasionTechniqueResult,
  PersuasionTriggerSpan,
  TechniqueStatus,
} from '@/src/types/investigation';

interface PersuasionAnalysisSectionProps {
  claimText: string;
  techniques: PersuasionTechniqueResult[];
}

const STATUS_LABEL: Record<TechniqueStatus, string> = {
  detected: 'Detected',
  pending_verification: 'Pending verification',
  not_detected: 'Not detected',
  unavailable: 'Unavailable',
};

/**
 * Safely highlights exact backend-provided trigger substrings/offsets using
 * plain React <mark> nodes — never uses dangerouslySetInnerHTML and never
 * highlights unrelated words.
 */
function renderHighlightedClaim(
  source: string,
  triggers: PersuasionTriggerSpan[],
): ReactNode {
  if (!source.trim() || triggers.length === 0) {
    return source;
  }

  const ranges: Array<{start: number; end: number}> = [];

  for (const trigger of triggers) {
    if (
      typeof trigger.start === 'number' &&
      typeof trigger.end === 'number' &&
      trigger.start >= 0 &&
      trigger.end > trigger.start &&
      trigger.end <= source.length
    ) {
      ranges.push({start: trigger.start, end: trigger.end});
      continue;
    }

    if (trigger.text.trim().length > 0) {
      const idx = source.toLowerCase().indexOf(trigger.text.trim().toLowerCase());
      if (idx !== -1) {
        ranges.push({start: idx, end: idx + trigger.text.trim().length});
      }
    }
  }

  if (ranges.length === 0) {
    return source;
  }

  // Sort and merge overlapping ranges.
  ranges.sort((a, b) => a.start - b.start);
  const merged: Array<{start: number; end: number}> = [];
  for (const range of ranges) {
    const prev = merged[merged.length - 1];
    if (prev && range.start <= prev.end) {
      prev.end = Math.max(prev.end, range.end);
    } else {
      merged.push({...range});
    }
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  merged.forEach((range, index) => {
    if (range.start > cursor) {
      nodes.push(<span key={`txt-${index}`}>{source.slice(cursor, range.start)}</span>);
    }
    nodes.push(
      <mark
        key={`hit-${index}`}
        className="rounded-sm bg-[#EED6DF] px-0.5 font-medium text-[#681332]"
      >
        {source.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  });

  if (cursor < source.length) {
    nodes.push(<span key="tail">{source.slice(cursor)}</span>);
  }

  return nodes;
}

/**
 * Report Section 3 — Persuasion Analysis.
 * Displays the six confirmed persuasion techniques and exact backend trigger text.
 */
export function PersuasionAnalysisSection({
  claimText,
  techniques,
}: PersuasionAnalysisSectionProps) {
  const allTriggers = techniques.flatMap((tech) =>
    tech.status === 'detected' || tech.status === 'pending_verification' ? tech.triggers : [],
  );

  return (
    <section
      aria-labelledby="report-persuasion-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-persuasion-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        3. Persuasion Analysis
      </h2>
      <p className="mt-1.5 font-body text-[13.5px] leading-relaxed text-[#78656E]">
        Covers the six persuasion techniques analysed by the backend. A discount is never described
        as fake without sufficient historical price evidence.
      </p>

      {claimText.trim().length > 0 && (
        <div className="mt-5 rounded-lg border border-[#E5D5DA]/80 bg-[#F8F4EE]/70 p-4 font-body text-[14.5px] leading-[1.7] text-[#251C21]">
          {renderHighlightedClaim(claimText, allTriggers)}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {techniques.map((technique) => (
          <div
            key={technique.name}
            className="border-t border-[#E5D5DA] pt-3.5"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-body text-[14px] font-semibold text-[#251C21]">
                {technique.name}
              </h3>
              <span
                className={`font-body text-[12px] ${
                  technique.status === 'detected'
                    ? 'font-semibold text-[#681332]'
                    : technique.status === 'pending_verification'
                      ? 'font-medium text-[#B85C7C]'
                      : 'text-[#78656E]'
                }`}
              >
                {STATUS_LABEL[technique.status]}
              </span>
            </div>

            {technique.explanation && (
              <p className="mt-1.5 font-body text-[13px] leading-relaxed text-[#5C4A52]">
                {technique.explanation}
              </p>
            )}

            {technique.triggers.length > 0 && (
              <p className="mt-2 font-body text-[12px] text-[#78656E]">
                Triggers: {technique.triggers.map((tr) => `“${tr.text}”`).join(', ')}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
