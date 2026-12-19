import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap",
  {
    variants: {
      tone: {
        neutral: "border-[#E5D9DD] bg-white text-[#3B3036]",
        brand: "border-[#E3C1CE] bg-[#F5E8ED] text-[#681332]",
        supported: "border-[#B7DEC6] bg-[#EAF5EE] text-[#1D6F42]",
        verify: "border-[#E9CFA0] bg-[#FCF4E2] text-[#915B00]",
        misleading: "border-[#E9BCC0] bg-[#FCEBEC] text-[#A32028]",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
