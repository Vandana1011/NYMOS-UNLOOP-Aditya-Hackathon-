import {useState} from 'react';
import type {DecisionAwarenessModel, RepeatedExposureEvidence} from '@/src/types/decision';

interface ReflectionChecklistProps {
  awareness: DecisionAwarenessModel;
  exposure: RepeatedExposureEvidence;
  exposureLoading: boolean;
}

interface ReflectionQuestionItem {
  id: string;
  question: string;
  relatedTechniqueKeys: string[];
}

const REFLECTION_QUESTIONS: readonly ReflectionQuestionItem[] = [
  {
    id: 'need',
    question: 'Do I actually need this product?',
    relatedTechniqueKeys: ['emotional_appeal', 'social_proof'],
  },
  {
    id: 'alternatives',
    question: 'Have I compared alternative prices?',
    relatedTechniqueKeys: ['fake_discount'],
  },
  {
    id: 'without_offer',
    question: 'Would I buy it without the limited-time offer?',
    relatedTechniqueKeys: ['urgency', 'scarcity', 'fomo'],
  },
  {
    id: 'budget',
    question: 'Does this purchase fit my budget?',
    relatedTechniqueKeys: ['fake_discount', 'urgency'],
  },
  {
    id: 'claim_verification',
    question: 'Is there any important claim that still needs verification?',
    relatedTechniqueKeys: ['fake_discount', 'social_proof'],
  },
] as const;

/**
 * Neutral regret awareness & reflection prompts paired with actual detected
 * techniques from the backend and strictly factual Exposure Diary matching.
 * Never produces a regret score, prediction, or diagnosis.
 */
export function ReflectionChecklist({
  awareness,
  exposure,
  exposureLoading,
}: ReflectionChecklistProps) {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setCheckedIds((prev) => ({...prev, [id]: !prev[id]}));
  };

  const findRelatedLabels = (keys: string[]): string[] => {
    const all = [...awareness.detectedTechniques, ...awareness.pendingVerification];
    return all.filter((item) => keys.includes(item.key)).map((item) => item.label);
  };

  return (
    <section
      aria-labelledby="reflection-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
    >
      <div className="border-b border-[#E5D5DA]/80 pb-4">
        <h2
          id="reflection-heading"
          className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
        >
          Regret Awareness &amp; Reflection
        </h2>
        <p className="mt-1 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">
          A neutral checklist to slow down before deciding. These responses remain local and are
          never scored or diagnosed.
        </p>
      </div>

      <ul className="mt-4 divide-y divide-[#E5D5DA]/80">
        {REFLECTION_QUESTIONS.map((item) => {
          const relatedLabels = findRelatedLabels(item.relatedTechniqueKeys);
          const checked = Boolean(checkedIds[item.id]);

          return (
            <li key={item.id} className="py-3.5 first:pt-1 last:pb-1">
              <label
                htmlFor={`reflect-${item.id}`}
                className="flex cursor-pointer items-start gap-3"
              >
                <input
                  id={`reflect-${item.id}`}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(item.id)}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-[#C9B3BC] accent-[#681332]"
                />
                <span className="min-w-0 space-y-1">
                  <span className="block font-body text-[14.5px] font-medium leading-snug text-[#251C21]">
                    {item.question}
                  </span>
                  {relatedLabels.length > 0 && (
                    <span className="block font-body text-[12px] text-[#78656E]">
                      Related signal: {relatedLabels.join(' · ')}
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-3.5">
        <p className="font-body text-[12px] font-semibold uppercase tracking-[0.08em] text-[#78656E]">
          Repeated product exposure
        </p>
        <p className="mt-1 font-body text-[13.5px] text-[#251C21]">
          {exposureLoading ? 'Checking your Exposure Diary…' : exposure.note}
        </p>
        {!exposureLoading && exposure.status === 'available' && exposure.exposureTypes.length > 0 && (
          <p className="mt-1 font-body text-[12px] text-[#5C4A52]">
            Recorded exposure types: {exposure.exposureTypes.join(' · ')}
          </p>
        )}
      </div>
    </section>
  );
}
