import {useLanguage} from '@/src/context/LanguageContext';
import type {PersuasionTechniqueStatus} from '@/src/types/persuasion';
import type {EmotionalTechniqueSignal} from '@/src/types/voice';

interface EmotionalTriggerCardProps {
  emotionalAppealStatus: PersuasionTechniqueStatus;
  emotionalTriggers: string[];
  emotionalExplanation: string | null;
  relevantTechniques: EmotionalTechniqueSignal[];
}

const STATUS_STYLE: Record<PersuasionTechniqueStatus, string> = {
  detected: 'font-semibold text-[#681332]',
  not_detected: 'text-[#78656E]',
  needs_review: 'font-medium text-[#8C1D40]',
  needs_verification: 'font-medium text-[#B85C7C]',
  unavailable: 'text-[#78656E] italic',
};

/**
 * Displays Emotional Appeal detection status, exact detected emotional trigger
 * phrases, and relevant persuasion signals strictly separated from general
 * consumer education. Never diagnoses the user's emotional state.
 */
export function EmotionalTriggerCard({
  emotionalAppealStatus,
  emotionalTriggers,
  emotionalExplanation,
  relevantTechniques,
}: EmotionalTriggerCardProps) {
  const {t} = useLanguage();

  return (
    <section
      aria-labelledby="emotional-influence-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5D5DA]/80 pb-4">
        <h2
          id="emotional-influence-heading"
          className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
        >
          {t.emotionalAppeal.triggersHeading}
        </h2>
        <span className={`font-body text-[13px] ${STATUS_STYLE[emotionalAppealStatus]}`}>
          Emotional Appeal: {t.psychologicalBehaviour.status[emotionalAppealStatus]}
        </span>
      </div>

      <div className="space-y-2.5 font-body text-[14px]">
        {emotionalExplanation ? (
          <p className="leading-relaxed text-[#251C21]">{emotionalExplanation}</p>
        ) : (
          <p className="text-[#78656E] italic">
            No backend emotional appeal explanation has been returned for this investigation.
          </p>
        )}

        {emotionalTriggers.length > 0 && (
          <p className="text-[13.5px] text-[#5C4A52]">
            <span className="font-medium text-[#251C21]">Exact emotional trigger phrases: </span>
            {emotionalTriggers.map((phrase) => `“${phrase}”`).join(', ')}
          </p>
        )}
      </div>

      {relevantTechniques.length > 0 && (
        <div className="space-y-3 border-t border-[#E5D5DA]/80 pt-4">
          {relevantTechniques.map((tech) => (
            <article
              key={tech.key}
              className="rounded-lg border border-[#E5D5DA]/80 bg-[#F8F4EE]/60 p-4 space-y-2 font-body text-[13px]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold text-[#251C21]">{tech.label}</h3>
                <span className={`text-[12px] ${STATUS_STYLE[tech.status]}`}>
                  {t.psychologicalBehaviour.status[tech.status]}
                </span>
              </div>

              {tech.explanation && (
                <p className="text-[#251C21] leading-relaxed">{tech.explanation}</p>
              )}

              {tech.triggers.length > 0 && (
                <p className="text-[#5C4A52]">
                  Detected phrases: {tech.triggers.map((tr) => `“${tr}”`).join(', ')}
                </p>
              )}

              <p className="text-[12px] text-[#78656E] border-t border-[#E5D5DA]/60 pt-2">
                <span className="font-medium">General information: </span>
                {tech.educationalNote}
              </p>
            </article>
          ))}
        </div>
      )}

      <p className="font-body text-[12px] leading-relaxed text-[#78656E]">
        {t.emotionalAppeal.educationalDisclaimer}
      </p>
    </section>
  );
}
