import {AlertCircle, Eye, EyeOff, Lock} from 'lucide-react';
import {type ChangeEvent, type FocusEvent, useState} from 'react';

interface PasswordInputProps {
  id: string;
  name: string;
  label: string;
  value: string;
  placeholder: string;
  autoComplete: 'current-password' | 'new-password';
  error?: string;
  disabled?: boolean;
  required?: boolean;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (event: FocusEvent<HTMLInputElement>) => void;
  describedById?: string;
}

/**
 * Accessible password input with independent visibility toggle,
 * lock affordance, and inline error messaging.
 */
export function PasswordInput({
  id,
  name,
  label,
  value,
  placeholder,
  autoComplete,
  error,
  disabled = false,
  required = true,
  onChange,
  onBlur,
  describedById,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const errorId = `${id}-error`;
  const ariaDescribedBy = [error ? errorId : null, describedById ?? null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block font-body text-[14px] font-medium text-[#251C21]"
      >
        {label}
      </label>

      <div className="relative">
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-[17px] w-[17px] text-[#78656E]"
        />

        <input
          id={id}
          name={name}
          type={isVisible ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={ariaDescribedBy || undefined}
          onChange={onChange}
          onBlur={onBlur}
          className={`h-[48px] w-full rounded-[9px] border bg-[#FFFCF9] pl-10 pr-11 font-body text-[15px] text-[#251C21] placeholder:text-[#78656E]/70 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-65 ${
            error
              ? 'border-[#B42318] focus:border-[#B42318] focus:ring-2 focus:ring-[#B42318]/18'
              : 'border-[#E5D5DA] focus:border-[#681332] focus:ring-2 focus:ring-[#681332]/14'
          }`}
        />

        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={isVisible}
          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-md text-[#78656E] hover:text-[#681332] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#681332] transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {isVisible ? (
            <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-1.5 font-body text-[12.5px] leading-[1.4] text-[#B42318]"
        >
          <AlertCircle className="mt-[2px] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
