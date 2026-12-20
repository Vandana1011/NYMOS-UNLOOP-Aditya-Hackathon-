import {ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {useLanguage} from '@/src/context/LanguageContext';
import {usePreviewMode} from '@/src/context/PreviewModeContext';

/**
 * Optional Reflection Panel listing four neutral consumer reflection prompts
 * and linking directly to the Decision Centre opportunity-cost calculator.
 */
export function ReflectionPanel() {
  const {t} = useLanguage();
  const {isPreviewMode} = usePreviewMode();
  const decisionPath = isPreviewMode ? '/preview/decision-centre' : APP_ROUTES.decisionCentre;

  return (
    <section
      aria-labelledby="reflection-panel-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#F8F4EE]/75 p-6 sm:p-8 space-y-5"
    >
      <div>
        <h2
          id="reflection-panel-heading"
          className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
        >
          {t.emotionalAppeal.reflectionHeading}
        </h2>
        <p className="mt-1 font-body text-[13.5px] leading-relaxed text-[#78656E]">
          {t.emotionalAppeal.reflectionSubtitle}
        </p>
      </div>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {t.emotionalAppeal.reflectionQuestions.map((question, idx) => (
          <li
            key={idx}
            className="rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 py-3.5 font-body text-[14px] leading-relaxed text-[#251C21]"
          >
            {question}
          </li>
        ))}
      </ul>

      <div>
        <Link
          to={decisionPath}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-[#681332]/35 bg-[#FFFCF9] px-4 py-2 font-body text-[13.5px] font-medium text-[#681332] transition-colors hover:bg-[#EED6DF]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          <span>{t.emotionalAppeal.decisionCentreCta}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
