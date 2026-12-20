import {AlertCircle, CheckCircle2, Info} from 'lucide-react';

export type AuthNoticeTone = 'error' | 'success' | 'info';

interface AuthErrorMessageProps {
  message: string;
  tone?: AuthNoticeTone;
  id?: string;
}

const TONE_STYLES: Record<AuthNoticeTone, {container: string; icon: typeof AlertCircle}> = {
  error: {
    container: 'border-[#B42318]/25 bg-[#B42318]/[0.06] text-[#B42318]',
    icon: AlertCircle,
  },
  success: {
    container: 'border-[#287A55]/25 bg-[#287A55]/[0.07] text-[#287A55]',
    icon: CheckCircle2,
  },
  info: {
    container: 'border-[#E5D5DA] bg-[#EED6DF]/35 text-[#4E0E26]',
    icon: Info,
  },
};

/**
 * Accessible status and error banner pairing explicit iconography with clear text
 * so validation and backend states are never conveyed by color alone.
 */
export function AuthErrorMessage({message, tone = 'error', id}: AuthErrorMessageProps) {
  const {container, icon: Icon} = TONE_STYLES[tone];

  return (
    <div
      id={id}
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 font-body text-[13.5px] leading-[1.5] ${container}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
