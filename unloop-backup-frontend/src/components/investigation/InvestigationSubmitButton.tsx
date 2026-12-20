import {ArrowRight, Loader2, ScanSearch} from 'lucide-react';

interface InvestigationSubmitButtonProps {
  isSubmitting: boolean;
  label?: string;
  loadingLabel?: string;
  icon?: 'scan' | 'arrow';
  disabled?: boolean;
  onClick?: () => void;
  type?: 'submit' | 'button';
}

/**
 * Primary burgundy investigation action button reused for both
 * Scan & Extract and Continue Investigation steps.
 */
export function InvestigationSubmitButton({
  isSubmitting,
  label = 'Scan & Extract',
  loadingLabel = 'Processing…',
  icon = 'scan',
  disabled = false,
  onClick,
  type = 'submit',
}: InvestigationSubmitButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isSubmitting || disabled}
      className="inline-flex h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#681332] px-7 font-body text-[15px] font-medium text-[#F8F4EE] transition-colors duration-150 hover:bg-[#4E0E26] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#681332] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto sm:min-w-[210px]"
    >
      {isSubmitting ? (
        <>
          <Loader2
            className="h-4 w-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          {icon === 'scan' && <ScanSearch className="h-4 w-4" aria-hidden="true" />}
          <span>{label}</span>
          {icon === 'arrow' && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </>
      )}
    </button>
  );
}
