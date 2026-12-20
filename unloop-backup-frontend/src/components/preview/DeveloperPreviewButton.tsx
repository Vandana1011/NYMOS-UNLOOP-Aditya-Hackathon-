import {Eye} from 'lucide-react';
import {Link} from 'react-router-dom';

/**
 * Small temporary entry button rendered strictly in development mode
 * so teammates can visually inspect UNLOOP screens before backend connection.
 * Excluded from production builds via import.meta.env.DEV.
 */
export function DeveloperPreviewButton() {
  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <Link
      to="/preview/welcome"
      aria-label="Open Developer Preview mode"
      className="fixed right-4 bottom-4 z-40 inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#681332]/25 bg-[#FFFCF9]/95 px-3 py-1.5 font-body text-[12px] font-medium text-[#681332] shadow-sm backdrop-blur-sm transition-colors hover:border-[#681332] hover:bg-[#EED6DF]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332]"
    >
      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">Developer Preview</span>
    </Link>
  );
}
