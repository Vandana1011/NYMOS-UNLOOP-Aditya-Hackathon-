import {AlertCircle, RotateCcw} from 'lucide-react';
import {useLanguage} from '@/src/context/LanguageContext';

interface InvestigationErrorStateProps {
  title: string;
  message: string;
  detail?: string;
  onRetry?: () => void;
  onSwitchToText?: () => void;
  onDismiss?: () => void;
}

/**
 * Accessible error/notice state distinguishing backend-not-configured,
 * adapter-pending modes, and live API errors without inventing results.
 */
export function InvestigationErrorState({
  title,
  message,
  detail,
  onRetry,
  onSwitchToText,
  onDismiss,
}: InvestigationErrorStateProps) {
  const {t} = useLanguage();

  return (
    <div
      role="alert"
      className="rounded-lg border border-[#8C1D40]/30 bg-[#F8F4EE] px-5 py-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8C1D40]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-body text-[14px] font-semibold text-[#251C21]">{title}</p>
          <p className="mt-1 font-body text-[13.5px] leading-relaxed text-[#5C4A52]">{message}</p>
          {detail && (
            <p className="mt-1.5 font-body text-[12.5px] text-[#78656E]">{detail}</p>
          )}

          {(onRetry || onSwitchToText || onDismiss) && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              {onSwitchToText && (
                <button
                  type="button"
                  onClick={onSwitchToText}
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-md bg-[#681332] px-4 py-1.5 font-body text-[13px] font-medium text-[#F8F4EE] transition-colors hover:bg-[#4E0E26]"
                >
                  {t.investigation.notices.switchToText}
                </button>
              )}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#E5D5DA] bg-[#FFFCF9] px-4 py-1.5 font-body text-[13px] font-medium text-[#251C21] transition-colors hover:border-[#681332]/40 hover:text-[#681332]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.common.retry}</span>
                </button>
              )}
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-md px-3 py-1.5 font-body text-[13px] font-medium text-[#78656E] transition-colors hover:text-[#251C21]"
                >
                  {t.common.close}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
