import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E5D9DD] bg-white shadow-[0_10px_28px_-14px_rgba(104,19,50,0.09)]",
        className
      )}
      {...props}
    />
  );
}
