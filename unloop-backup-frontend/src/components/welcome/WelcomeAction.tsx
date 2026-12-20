import {ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';

interface WelcomeActionProps {
  /** Ensures the action stays inert and non-focusable until animation reveals it or is skipped. */
  isEnabled: boolean;
  /** Destination route (defaults to /app/investigation; /preview/investigation in dev preview). */
  to?: string;
}

/**
 * Single primary call-to-action displayed on the authenticated welcome experience.
 */
export function WelcomeAction({isEnabled, to = APP_ROUTES.investigation}: WelcomeActionProps) {
  return (
    <Link
      to={to}
      aria-disabled={!isEnabled}
      tabIndex={isEnabled ? 0 : -1}
      onClick={(event) => {
        if (!isEnabled) {
          event.preventDefault();
        }
      }}
      className={`unloop-welcome-action-btn inline-flex h-[52px] w-[260px] max-w-full items-center justify-center gap-2.5 rounded-[9px] bg-[#681332] font-body text-[15.5px] font-medium text-[#F8F4EE] hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#681332] ${
        isEnabled ? 'cursor-pointer' : 'pointer-events-none'
      }`}
    >
      <span>Start Investigation</span>
      <ArrowRight className="unloop-welcome-arrow h-4 w-4" aria-hidden="true" />
    </Link>
  );
}
