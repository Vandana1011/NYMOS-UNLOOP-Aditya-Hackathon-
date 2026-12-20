import {ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {resolveWorkspacePath, usePreviewMode} from '@/src/context/PreviewModeContext';

const NEXT_DESTINATIONS = [
  {label: 'Evidence Lookup', path: APP_ROUTES.evidenceLookup},
  {label: 'Psychological Behaviour', path: APP_ROUTES.psychologicalBehaviour},
  {label: 'Emotional Appeal', path: APP_ROUTES.emotionalAppeal},
  {label: 'Influence Network', path: APP_ROUTES.influenceNetwork},
  {label: 'Decision Centre', path: APP_ROUTES.decisionCentre},
] as const;

/**
 * Report Section 8 — Next Actions.
 * Navigates between report modules reading the same shared InvestigationContext
 * without re-running the AI analysis pipeline.
 */
export function NextActionsSection() {
  const {isPreviewMode} = usePreviewMode();

  return (
    <section
      aria-labelledby="report-next-actions-heading"
      className="rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-6 sm:p-8 print:hidden"
    >
      <h2
        id="report-next-actions-heading"
        className="font-editorial text-[1.5rem] font-medium text-[#251C21]"
      >
        8. Next Actions
      </h2>
      <p className="mt-1.5 font-body text-[13.5px] text-[#78656E]">
        Continue exploring this investigation across workspace sections using the saved response.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {NEXT_DESTINATIONS.map((dest) => (
          <Link
            key={dest.path}
            to={resolveWorkspacePath(dest.path, isPreviewMode)}
            className="inline-flex min-h-[44px] items-center justify-between gap-2 rounded-lg border border-[#E5D5DA] bg-[#F8F4EE]/65 px-4 py-2.5 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/45 hover:bg-[#EED6DF]/35 hover:text-[#681332]"
          >
            <span className="truncate">{dest.label}</span>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#681332]" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}
