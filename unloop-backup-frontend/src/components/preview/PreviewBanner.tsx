import {ArrowLeft} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';

/**
 * Persistent compact indicator rendered exclusively in dev-only preview mode.
 * Clearly communicates that no backend connection or real authentication is active.
 */
export function PreviewBanner() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-40 flex min-h-[34px] w-full items-center justify-between gap-3 border-b border-[#F8F4EE]/15 bg-[#4E0E26] px-4 py-1.5 font-body text-[12px] font-medium text-[#F8F4EE]"
    >
      <p className="truncate">Development Preview — Backend Not Connected.</p>
      <Link
        to={APP_ROUTES.home}
        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[#EED6DF] transition-colors hover:text-[#F8F4EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EED6DF]"
      >
        <ArrowLeft className="h-3 w-3" aria-hidden="true" />
        <span>Exit Preview</span>
      </Link>
    </div>
  );
}
