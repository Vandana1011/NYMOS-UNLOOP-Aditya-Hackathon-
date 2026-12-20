import {BookmarkPlus, History, Printer, RotateCcw} from 'lucide-react';
import {Link} from 'react-router-dom';
import {APP_ROUTES} from '@/src/config/navigation';
import {resolveWorkspacePath, usePreviewMode} from '@/src/context/PreviewModeContext';

interface ReportActionsBarProps {
  onStartNew: () => void;
  onOpenDiary: () => void;
  onExportReport: () => void;
}

/**
 * Unified report actions bar with honest note that complete AI report persistence
 * requires a confirmed backend endpoint beyond POST /investigations/.
 */
export function ReportActionsBar({
  onStartNew,
  onOpenDiary,
  onExportReport,
}: ReportActionsBarProps) {
  const {isPreviewMode} = usePreviewMode();

  return (
    <div className="space-y-3 border-t border-[#E5D5DA] pt-6 print:hidden">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg bg-[#681332] px-5 font-body text-[13.5px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Start New Investigation</span>
        </button>

        <button
          type="button"
          onClick={onOpenDiary}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/45 hover:text-[#681332]"
        >
          <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
          <span>Save to Diary</span>
        </button>

        <button
          type="button"
          onClick={onExportReport}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/45 hover:text-[#681332]"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Export Report</span>
        </button>

        <Link
          to={resolveWorkspacePath(APP_ROUTES.myActivity, isPreviewMode)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#E5D5DA] bg-[#FFFCF9] px-4 font-body text-[13.5px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/45 hover:text-[#681332]"
        >
          <History className="h-4 w-4" aria-hidden="true" />
          <span>View Investigation History</span>
        </Link>
      </div>

      <p className="font-body text-[12px] leading-relaxed text-[#78656E]">
        Full AI report persistence awaits a confirmed backend report-storage endpoint; basic
        investigation records are stored separately via{' '}
        <code>POST /investigations/</code>. Exported reports include source citations, uncertainty
        labels, and UNLOOP educational disclaimers.
      </p>
    </div>
  );
}
