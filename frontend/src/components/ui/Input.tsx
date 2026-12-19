import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError = false, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={hasError || undefined}
        className={cn(
          "flex min-h-11 w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-[#251C21] placeholder:text-[#8A7A82] transition-colors",
          "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#681332]",
          "disabled:cursor-not-allowed disabled:opacity-60",
          hasError
            ? "border-[#A32028] focus-visible:outline-[#A32028]"
            : "border-[#D3BFC6] hover:border-[#B85C7C]",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
