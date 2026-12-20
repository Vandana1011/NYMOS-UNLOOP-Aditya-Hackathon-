import {Loader2} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';

interface InvestigationLoadingStateProps {
  message: string;
  onCancel: () => void;
  showActivities?: boolean;
}

const POSSIBLE_ACTIVITIES = [
  'Processing submitted information',
  'Analysing persuasion signals',
  'Examining product claims',
  'Retrieving relevant evidence',
  'Preparing the investigation report',
] as const;

/**
 * Indeterminate burgundy/rose loading state with cancellation support.
 * Never renders fake percentages or marks activities complete without backend confirmation.
 */
export function InvestigationLoadingState({
  message,
  onCancel,
  showActivities = false,
}: InvestigationLoadingStateProps) {
  const {t} = useLanguage();

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-4 rounded-xl border border-[#E5D5DA] bg-[#FFFCF9] p-5 sm:p-6"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Loader2
            className="h-5 w-5 shrink-0 animate-spin text-[#681332] motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p className="font-body text-[14.5px] font-medium text-[#251C21]">{message}</p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E5D5DA] bg-[#F8F4EE] px-4 py-1.5 font-body text-[13px] font-medium text-[#681332] transition-colors hover:border-[#681332]/50 hover:bg-[#EED6DF]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
        >
          {t.investigation.cancelRequest}
        </button>
      </div>

      {/* Subtle indeterminate burgundy/rose track (no percentage, no fake completion) */}
      <div
        aria-hidden="true"
        className="relative h-1.5 w-full overflow-hidden rounded-full bg-[#EED6DF]/70"
      >
        <div className="h-full w-2/5 animate-pulse rounded-full bg-gradient-to-r from-[#681332] via-[#B85C7C] to-[#681332] motion-reduce:animate-none" />
      </div>

      {showActivities && (
        <div className="border-t border-[#E5D5DA]/75 pt-4">
          <p className="font-body text-[12px] font-medium text-[#78656E]">
            Activities performed by the backend (status confirmed only upon response):
          </p>
          <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {POSSIBLE_ACTIVITIES.map((activity) => (
              <li
                key={activity}
                className="flex items-center gap-2 font-body text-[13px] text-[#5C4A52]"
              >
                <span className="h-1 w-1 shrink-0 rounded-full bg-[#B85C7C]/70" aria-hidden="true" />
                <span>{activity}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
