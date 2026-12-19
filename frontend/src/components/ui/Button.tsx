import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681332] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-[#681332] text-white hover:bg-[#4E0D25] active:bg-[#3F0A1D]",
        secondary:
          "border border-[#681332] bg-transparent text-[#681332] hover:bg-[#F5E8ED]",
        outline:
          "border border-[#D3BFC6] bg-white text-[#251C21] hover:border-[#B85C7C] hover:bg-[#FBF8F5]",
        ghost: "bg-transparent text-[#3B3036] hover:bg-[#EED6DF]/55 hover:text-[#681332]",
        soft: "bg-[#EED6DF] text-[#4E0D25] hover:bg-[#E5C5D2]",
      },
      size: {
        sm: "min-h-9 px-3.5 py-2 text-sm",
        md: "min-h-11 px-5 py-2.5 text-sm",
        lg: "min-h-12 px-6 py-3 text-[15px] font-semibold",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
