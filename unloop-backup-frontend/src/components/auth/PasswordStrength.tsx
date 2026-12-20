import type {PasswordStrengthResult} from '@/src/types/auth';

interface PasswordStrengthProps {
  strength: PasswordStrengthResult;
  id?: string;
}

const LEVEL_STYLES = {
  weak: {
    bar: 'bg-[#B42318]',
    text: 'text-[#B42318]',
    segments: 1,
  },
  moderate: {
    bar: 'bg-[#B85C7C]',
    text: 'text-[#681332]',
    segments: 2,
  },
  strong: {
    bar: 'bg-[#287A55]',
    text: 'text-[#287A55]',
    segments: 3,
  },
} as const;

/**
 * Thin editorial password strength indicator pairing segmented progress bars
 * with clear Weak / Moderate / Strong text feedback.
 */
export function PasswordStrength({strength, id}: PasswordStrengthProps) {
  const style = LEVEL_STYLES[strength.level];

  return (
    <div id={id} className="mt-2 space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((segment) => (
          <span
            key={`strength-segment-${segment}`}
            className={`h-[3px] rounded-full transition-colors duration-300 ${
              segment <= style.segments ? style.bar : 'bg-[#E5D5DA]'
            }`}
          />
        ))}
      </div>

      <div className="flex items-baseline justify-between gap-2 font-body text-[12.5px]">
        <span className={`font-medium ${style.text}`}>
          Password strength: {strength.label}
        </span>
        <span className="text-[#78656E] text-right">{strength.feedback}</span>
      </div>
    </div>
  );
}
