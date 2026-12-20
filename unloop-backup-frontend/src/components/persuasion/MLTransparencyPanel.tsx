import {ChevronDown, ChevronUp} from 'lucide-react';
import {useState} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';
import type {EvaluationReportMeta} from '@/src/types/persuasion';

interface MLTransparencyPanelProps {
  evaluationReport: EvaluationReportMeta | null;
}

const ARCHITECTURE_STEPS = [
  {
    title: 'Text preprocessing',
    detail: 'Normalizes advertisement text before feature extraction and linguistic matching.',
  },
  {
    title: 'TF-IDF feature extraction',
    detail: 'Converts promotional text into weighted term features for the trained classifiers.',
  },
  {
    title: 'Logistic Regression models (Urgency & Scarcity only)',
    detail:
      'Trained supervised classifiers are used specifically for Urgency and Scarcity detection alongside deterministic rules. Other techniques are not independently trained ML models.',
  },
  {
    title: 'Deterministic linguistic rules',
    detail: 'Rule-based analysis detects FOMO, Social Proof, and Emotional Appeal cues.',
  },
  {
    title: 'Hybrid persuasion detection',
    detail: 'Combines ML classifier outputs with transparent rule triggers into a structured response.',
  },
  {
    title: 'Evidence-based discount verification',
    detail:
      'Fake Discount assessment requires comparable historical price evidence before flagging a reference price.',
  },
  {
    title: 'Backend-generated influence score',
    detail:
      'The 0–100 score and intervention flag are computed strictly by the backend and never recalculated in the browser.',
  },
];

/**
 * Collapsible AI/ML Transparency Panel documenting UNLOOP's real hybrid
 * persuasion architecture. Never fabricates accuracy, precision, recall,
 * confidence, or F1 metrics.
 */
export function MLTransparencyPanel({evaluationReport}: MLTransparencyPanelProps) {
  const {t} = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <section
      aria-labelledby="ml-transparency-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9]"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="ml-transparency-content"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#681332]"
      >
        <h2
          id="ml-transparency-heading"
          className="font-editorial text-[1.35rem] font-medium text-[#251C21]"
        >
          {t.psychologicalBehaviour.transparencyHeading}
        </h2>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#78656E]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#78656E]" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="ml-transparency-content"
          className="space-y-4 border-t border-[#E5D5DA]/80 px-6 pb-6 pt-5 font-body text-[13.5px]"
        >
          <ol className="space-y-3">
            {ARCHITECTURE_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="mt-0.5 font-mono text-[12px] font-semibold text-[#B85C7C] tabular-nums">
                  {index + 1}.
                </span>
                <div>
                  <p className="font-semibold text-[#251C21]">{step.title}</p>
                  <p className="mt-0.5 leading-relaxed text-[#5C4A52]">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-lg border border-[#E5D5DA] bg-[#F8F4EE] p-4 text-[13px] leading-relaxed text-[#5C4A52]">
            {evaluationReport ? (
              <>
                <p className="font-semibold text-[#251C21]">
                  {evaluationReport.label} (Preliminary Evaluation)
                </p>
                {evaluationReport.details && <p className="mt-1">{evaluationReport.details}</p>}
              </>
            ) : (
              <p>
                Confirmed evaluation metrics (accuracy, precision, recall, confidence, or F1-score)
                are not attached to this backend response. Official dataset benchmarks and
                performance targets are not claimed here without supporting evaluation reports.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
