import {PauseCircle} from 'lucide-react';
import {useEffect, useState} from 'react';
import {useLanguage} from '@/src/context/LanguageContext';

interface InfluenceScoreGaugeProps {
  score: number | null;
  level: string | null;
  interventionRequired: boolean;
  evaluationStatus: string | null;
  onOpenIntervention?: () => void;
}

/**
 * Animated circular 0–100 Influence Score gauge powered strictly by the
 * backend-returned `influence_score`. Never recalculates scores client-side.
 * Respects `prefers-reduced-motion`.
 */
export function InfluenceScoreGauge({
  score,
  level,
  interventionRequired,
  evaluationStatus,
  onOpenIntervention,
}: InfluenceScoreGaugeProps) {
  const {t} = useLanguage();
  const hasScore = score !== null && Number.isFinite(score);
  const clamped = hasScore ? Math.max(0, Math.min(100, Math.round(score))) : 0;

  const [displayProgress, setDisplayProgress] = useState(0);

  useEffect(() => {
    if (!hasScore) {
      setDisplayProgress(0);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      setDisplayProgress(clamped);
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      setDisplayProgress(clamped);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [clamped, hasScore]);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - displayProgress / 100);

  return (
    <section
      aria-labelledby="influence-score-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-10">
        {/* Circular animated SVG gauge */}
        <div className="relative h-[164px] w-[164px] shrink-0">
          <svg
            viewBox="0 0 160 160"
            className="h-full w-full -rotate-90"
            role="img"
            aria-label={
              hasScore
                ? `Backend influence score: ${clamped} out of 100`
                : 'Backend influence score unavailable'
            }
          >
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke="#EED6DF"
              strokeWidth="12"
            />
            {hasScore && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#681332"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none"
              />
            )}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {hasScore ? (
              <>
                <span className="font-editorial text-[2.6rem] font-medium leading-none text-[#251C21] tabular-nums">
                  {clamped}
                </span>
                <span className="mt-1 font-body text-[12px] text-[#78656E] tabular-nums">
                  / 100
                </span>
              </>
            ) : (
              <span className="font-body text-[13px] font-medium text-[#78656E]">Unavailable</span>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3 text-center sm:text-left">
          <h2
            id="influence-score-heading"
            className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
          >
            Influence Score
          </h2>

          <dl className="space-y-1.5 font-body text-[14px]">
            <div className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
              <dt className="text-[#78656E]">Influence level:</dt>
              <dd className="font-semibold text-[#251C21]">{level ?? 'Unavailable'}</dd>
            </div>
            <div className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
              <dt className="text-[#78656E]">Intervention flag:</dt>
              <dd
                className={
                  interventionRequired
                    ? 'font-semibold text-[#681332]'
                    : 'font-medium text-[#5C4A52]'
                }
              >
                {hasScore
                  ? interventionRequired
                    ? 'Pause & Reflect flagged by backend'
                    : 'Not flagged'
                  : 'Unavailable'}
              </dd>
            </div>
            {evaluationStatus && (
              <div className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
                <dt className="text-[#78656E]">Evaluation status:</dt>
                <dd className="text-[#5C4A52]">{evaluationStatus}</dd>
              </div>
            )}
          </dl>

          <p className="font-body text-[13px] leading-relaxed text-[#78656E]">
            {t.psychologicalBehaviour.scoreDisclaimer}
          </p>

          {interventionRequired && onOpenIntervention && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onOpenIntervention}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#681332] px-4 py-2 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
              >
                <PauseCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.psychologicalBehaviour.pauseReflectCta}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
