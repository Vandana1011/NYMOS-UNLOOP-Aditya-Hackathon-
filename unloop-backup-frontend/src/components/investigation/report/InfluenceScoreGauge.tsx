interface InfluenceScoreGaugeProps {
  score: number | null;
  level: string | null;
  interventionRequired: boolean;
}

/**
 * Report Section 2 — Influence Score.
 * Renders the actual backend-returned 0–100 score on an accessible SVG semicircle gauge.
 * NEVER calculates a replacement score client-side.
 */
export function InfluenceScoreGauge({
  score,
  level,
  interventionRequired,
}: InfluenceScoreGaugeProps) {
  const hasScore = score !== null && Number.isFinite(score);
  const clamped = hasScore ? Math.max(0, Math.min(100, score)) : 0;
  const arcLength = Math.PI * 80; // radius = 80
  const dashOffset = arcLength * (1 - clamped / 100);

  return (
    <section
      aria-labelledby="report-influence-score-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8"
    >
      <h2
        id="report-influence-score-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        2. Influence Score
      </h2>

      <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
        <div className="relative flex h-[126px] w-[210px] shrink-0 flex-col items-center justify-end">
          <svg
            viewBox="0 0 200 115"
            className="h-full w-full"
            role="img"
            aria-label={
              hasScore
                ? `Backend influence score: ${clamped} out of 100`
                : 'Backend influence score unavailable'
            }
          >
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="#EED6DF"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {hasScore && (
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#681332"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
              />
            )}
          </svg>

          <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
            {hasScore ? (
              <p className="font-body text-[34px] font-semibold leading-none text-[#251C21] tabular-nums">
                {clamped}
                <span className="ml-1 text-[14px] font-normal text-[#78656E]">/100</span>
              </p>
            ) : (
              <p className="font-body text-[14px] font-medium text-[#78656E]">Unavailable</p>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2.5 text-center sm:text-left">
          <p className="font-body text-[14.5px] text-[#251C21]">
            <span className="text-[#78656E]">Influence level: </span>
            <strong className="font-semibold">{level ?? 'Unavailable'}</strong>
          </p>
          <p className="font-body text-[14px] text-[#251C21]">
            <span className="text-[#78656E]">Intervention flag: </span>
            <strong className="font-semibold text-[#681332]">
              {hasScore ? (interventionRequired ? 'Pause & Reflect recommended' : 'Not flagged') : 'Unavailable'}
            </strong>
          </p>
          <p className="font-body text-[13px] leading-relaxed text-[#78656E]">
            This score reflects detected persuasion signals returned by the backend. It is{' '}
            <strong className="font-medium text-[#251C21]">not</strong> a fraud probability or a
            product quality rating.
          </p>
        </div>
      </div>
    </section>
  );
}
