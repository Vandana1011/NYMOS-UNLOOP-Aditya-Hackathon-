import type {ReactNode} from 'react';
import {TriggerLegend} from '@/src/components/persuasion/TriggerLegend';
import {useLanguage} from '@/src/context/LanguageContext';
import type {HighlightTriggerSpan, PersuasionKey} from '@/src/types/persuasion';
import {TECHNIQUE_HIGHLIGHT_STYLE} from '@/src/utils/persuasionViewModel';

interface TriggerHighlightedTextProps {
  advertisementText: string | null;
  triggers: HighlightTriggerSpan[];
  onSelectTechnique: (key: PersuasionKey) => void;
}

interface ResolvedSpan {
  start: number;
  end: number;
  trigger: HighlightTriggerSpan;
}

/**
 * Resolves exact backend trigger offsets safely. Falls back to exact substring
 * search only when start/end offsets are omitted. Never invents extra triggers.
 */
function resolveTriggerSpans(
  source: string,
  triggers: HighlightTriggerSpan[],
): ResolvedSpan[] {
  const spans: ResolvedSpan[] = [];

  for (const trigger of triggers) {
    if (
      typeof trigger.start === 'number' &&
      typeof trigger.end === 'number' &&
      trigger.start >= 0 &&
      trigger.end > trigger.start &&
      trigger.end <= source.length
    ) {
      spans.push({start: trigger.start, end: trigger.end, trigger});
      continue;
    }

    const needle = trigger.text.trim();
    if (!needle) continue;
    const idx = source.toLowerCase().indexOf(needle.toLowerCase());
    if (idx !== -1) {
      spans.push({start: idx, end: idx + needle.length, trigger});
    }
  }

  return spans;
}

/**
 * Builds non-overlapping boundary segments so overlapping backend spans render
 * safely without corrupting or duplicating original advertisement characters.
 */
function buildSegmentedNodes(
  source: string,
  resolved: ResolvedSpan[],
  onSelectTechnique: (key: PersuasionKey) => void,
): ReactNode {
  if (resolved.length === 0) {
    return source;
  }

  const boundaries = new Set<number>([0, source.length]);
  for (const span of resolved) {
    boundaries.add(span.start);
    boundaries.add(span.end);
  }
  const sortedPoints = Array.from(boundaries).sort((a, b) => a - b);

  const nodes: ReactNode[] = [];

  for (let i = 0; i < sortedPoints.length - 1; i++) {
    const start = sortedPoints[i];
    const end = sortedPoints[i + 1];
    if (end <= start) continue;

    const covering = resolved.filter((span) => span.start <= start && span.end >= end);
    const segmentText = source.slice(start, end);

    if (covering.length === 0) {
      nodes.push(<span key={`plain-${start}-${end}`}>{segmentText}</span>);
      continue;
    }

    // Prefer shortest/most specific span when overlapping; expose all matching labels via title/aria-label.
    covering.sort((a, b) => a.end - a.start - (b.end - b.start));
    const primary = covering[0].trigger;
    const style = TECHNIQUE_HIGHLIGHT_STYLE[primary.techniqueKey];
    const labels = Array.from(new Set(covering.map((c) => c.trigger.techniqueLabel))).join(', ');

    nodes.push(
      <button
        key={`hit-${start}-${end}`}
        type="button"
        title={`Technique: ${labels}`}
        aria-label={`${segmentText} — ${labels}`}
        onClick={() => onSelectTechnique(primary.techniqueKey)}
        className={`inline cursor-pointer rounded-sm border-b-2 px-0.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#681332] ${style.bg} ${style.border} ${style.text}`}
      >
        {segmentText}
      </button>,
    );
  }

  return nodes;
}

/**
 * Dedicated Advertisement Trigger Analysis panel.
 * Safely renders original advertisement text with clickable backend trigger
 * spans and handles overlapping ranges cleanly without HTML injection.
 */
export function TriggerHighlightedText({
  advertisementText,
  triggers,
  onSelectTechnique,
}: TriggerHighlightedTextProps) {
  const {t} = useLanguage();
  const source = advertisementText ?? '';
  const resolved = source ? resolveTriggerSpans(source, triggers) : [];
  const activeTechniqueKeys = Array.from(
    new Set(resolved.map((span) => span.trigger.techniqueKey)),
  );

  return (
    <section
      aria-labelledby="trigger-analysis-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8 space-y-4"
    >
      <div>
        <h2
          id="trigger-analysis-heading"
          className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
        >
          {t.psychologicalBehaviour.triggerHeading}
        </h2>
        <p className="mt-1 font-body text-[13px] leading-relaxed text-[#78656E]">
          {t.psychologicalBehaviour.triggerHint}
        </p>
      </div>

      {!source.trim() ? (
        <p className="font-body text-[14px] text-[#78656E] italic">
          Original advertisement text is unavailable for this investigation.
        </p>
      ) : (
        <>
          <div className="rounded-lg border border-[#E5D5DA]/80 bg-[#F8F4EE]/75 p-5 font-body text-[15px] leading-[1.85] text-[#251C21] break-words">
            {buildSegmentedNodes(source, resolved, onSelectTechnique)}
          </div>

          {activeTechniqueKeys.length > 0 ? (
            <TriggerLegend
              activeTechniqueKeys={activeTechniqueKeys}
              onSelectTechnique={onSelectTechnique}
            />
          ) : (
            <p className="font-body text-[13px] text-[#78656E] italic">
              No exact trigger spans were returned by the backend for this text.
            </p>
          )}
        </>
      )}
    </section>
  );
}
