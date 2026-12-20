import {useLanguage} from '@/src/context/LanguageContext';

interface PsychologicalExplanationProps {
  text: string;
}

/**
 * Neutral educational context explaining how a persuasion technique can affect
 * consumer decisions. Clearly labelled separately from backend findings so it
 * never diagnoses the user or claims they have been manipulated.
 */
export function PsychologicalExplanation({text}: PsychologicalExplanationProps) {
  const {t} = useLanguage();

  return (
    <div className="rounded-lg border border-[#E5D5DA]/80 bg-[#F8F4EE]/65 p-3.5 font-body text-[13px] leading-relaxed text-[#5C4A52]">
      <p className="text-[11.5px] font-semibold text-[#78656E]">
        {t.psychologicalBehaviour.educationalLabel}
      </p>
      <p className="mt-1">{text}</p>
    </div>
  );
}
