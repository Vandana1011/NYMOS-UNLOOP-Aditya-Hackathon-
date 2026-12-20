import {AlertCircle, PauseCircle, Volume2} from 'lucide-react';
import type {DecisionAwarenessModel} from '@/src/types/decision';

interface InfluenceAwarenessCardProps {
  awareness: DecisionAwarenessModel;
  onOpenPauseModal: () => void;
  canOpenVoiceCompanion: boolean;
}

const DEFAULT_SCORE_DISCLAIMER =
  'This influence score comes directly from the backend persuasion engine and reflects persuasive phrasing signals. It is not a fraud probability, manipulation percentage, or product quality rating.';

/**
 * Displays backend-computed AI/ML persuasion awareness verbatim.
 * Never recalculates the influence score or triggers intervention client-side.
 * Clearly separates detected techniques from items pending verification.
 */
export function InfluenceAwarenessCard({
  awareness,
  onOpenPauseModal,
  canOpenVoiceCompanion,
}: InfluenceAwarenessCardProps) {
  if (!awareness.hasAnalysisResult) {
    return (
      <section
        aria-labelledby="influence-awareness-heading"
        className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
      >
        <h2
          id="influence-awareness-heading"
          className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
        >
          AI/ML Influence Awareness
        </h2>
        <p className="mt-3 font-body text-[14px] leading-relaxed text-[#5C4A52]">
          Persuasion analysis results are not available yet for this investigation. Run analysis in
          the Investigation workspace to view backend influence signals.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="influence-awareness-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-4 border-b border-[#E5D5DA]/80 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <p className="font-body text-[12px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
            Backend Persuasion Engine
            {awareness.evaluationStatus ? ` · ${awareness.evaluationStatus.replace(/_/g, ' ')}` : ''}
          </p>
          <h2
            id="influence-awareness-heading"
            className="font-editorial text-[1.45rem] font-medium leading-tight text-[#251C21]"
          >
            AI/ML Influence Awareness
          </h2>
        </div>

        <div className="flex items-baseline gap-4">
          <div className="sm:text-right">
            <p className="font-body text-[11.5px] font-medium uppercase tracking-[0.08em] text-[#78656E]">
              Influence score
            </p>
            <p className="font-body text-[2rem] font-semibold leading-none text-[#681332] lining-nums tabular-nums">
              {awareness.influenceScore !== null ? (
                <>
                  {awareness.influenceScore}
                  <span className="text-[14px] font-normal text-[#78656E]"> / 100</span>
                </>
              ) : (
                'Unavailable'
              )}
            </p>
            {awareness.influenceLevel && (
              <p className="mt-1 font-body text-[12.5px] font-medium text-[#5C4A52]">
                Level: {awareness.influenceLevel}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Pause Intervention banner — strictly controlled by backend intervention_required */}
      {awareness.interventionRequired && (
        <div
          role="region"
          aria-label="Pause intervention"
          className="mt-5 flex flex-col gap-4 rounded-xl border border-[#B85C7C]/50 bg-[#EED6DF]/35 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="flex items-start gap-3">
            <PauseCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#681332]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-body text-[14px] font-semibold text-[#4E0E26]">
                Pause intervention triggered by backend threshold
              </p>
              <p className="font-body text-[13px] leading-relaxed text-[#5C4A52]">
                The backend marked this advertisement for pause reflection (configured threshold
                above 70). Continuing does not record a purchase.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPauseModal}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681332] px-4 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26]"
          >
            <PauseCircle className="h-4 w-4" aria-hidden="true" />
            <span>Pause and reflect</span>
          </button>
        </div>
      )}

      {/* Detected Techniques vs Pending Verification */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <h3 className="font-body text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#681332]">
            Detected techniques ({awareness.detectedTechniques.length})
          </h3>
          {awareness.detectedTechniques.length === 0 ? (
            <p className="font-body text-[13.5px] text-[#5C4A52]">
              No persuasion techniques were marked as detected by the backend.
            </p>
          ) : (
            <ul className="divide-y divide-[#E5D5DA]/80 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/50">
              {awareness.detectedTechniques.map((tech) => (
                <li key={tech.key} className="space-y-2 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-body text-[14.5px] font-semibold text-[#251C21]">
                      {tech.label}
                    </span>
                    <span className="font-body text-[12px] font-medium text-[#681332] lining-nums tabular-nums">
                      Detected
                      {tech.mlPrediction !== null && ` · ML: ${tech.mlPrediction}`}
                      {tech.mlProbability !== null &&
                        ` (${Math.round(tech.mlProbability * 100)}%)`}
                    </span>
                  </div>
                  {tech.reason && (
                    <p className="font-body text-[13px] leading-relaxed text-[#5C4A52]">
                      {tech.reason}
                    </p>
                  )}
                  {tech.triggerEvidence.length > 0 && (
                    <div className="pt-0.5">
                      <p className="font-body text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#78656E]">
                        Trigger words
                      </p>
                      <p className="mt-0.5 font-body text-[13px] italic text-[#4E0E26]">
                        {tech.triggerEvidence.map((word) => `“${word}”`).join(' · ')}
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0 space-y-3">
          <h3 className="font-body text-[12.5px] font-semibold uppercase tracking-[0.08em] text-[#5C4A52]">
            Pending verification ({awareness.pendingVerification.length})
          </h3>
          {awareness.pendingVerification.length === 0 ? (
            <p className="font-body text-[13.5px] text-[#5C4A52]">
              No techniques are currently flagged as pending verification.
            </p>
          ) : (
            <ul className="divide-y divide-[#E5D5DA]/80 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/30">
              {awareness.pendingVerification.map((tech) => (
                <li key={tech.key} className="space-y-2 p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-body text-[14.5px] font-semibold text-[#251C21]">
                      {tech.label}
                    </span>
                    <span className="font-body text-[12px] font-medium text-[#78656E]">
                      Pending verification
                    </span>
                  </div>
                  {tech.reason && (
                    <p className="font-body text-[13px] leading-relaxed text-[#5C4A52]">
                      {tech.reason}
                    </p>
                  )}
                  {tech.triggerEvidence.length > 0 && (
                    <p className="font-body text-[13px] italic text-[#5C4A52]">
                      Referenced phrase:{' '}
                      {tech.triggerEvidence.map((word) => `“${word}”`).join(' · ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}

          {canOpenVoiceCompanion && !awareness.interventionRequired && (
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenPauseModal}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 font-body text-[13px] font-medium text-[#681332] transition-colors hover:border-[#681332]/40 hover:bg-[#F8F4EE]"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Open Pause &amp; Voice Companion</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Loaded ML models & honest disclaimer */}
      <div className="mt-6 space-y-2 border-t border-[#E5D5DA]/80 pt-4">
        <div className="flex items-start gap-2 text-[#5C4A52]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#78656E]" aria-hidden="true" />
          <p className="font-body text-[12.5px] leading-relaxed">
            {awareness.disclaimer ?? DEFAULT_SCORE_DISCLAIMER}
          </p>
        </div>
        {awareness.loadedMlModels.length > 0 && (
          <p className="pl-6 font-body text-[12px] text-[#78656E]">
            Loaded ML models: {awareness.loadedMlModels.join(' · ')}
          </p>
        )}
      </div>
    </section>
  );
}
