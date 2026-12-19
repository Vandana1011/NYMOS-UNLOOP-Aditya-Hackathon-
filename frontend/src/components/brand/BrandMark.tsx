import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  showWordmark?: boolean;
  tone?: "dark" | "light";
  size?: "sm" | "md";
}

/**
 * Compact header/footer lockup referencing the original UNLOOP logo mark
 * (public/unloop-home-logo.png) so navigation stays crisp at small sizes.
 */
export function BrandMark({
  className,
  showWordmark = true,
  tone = "dark",
  size = "md",
}: BrandMarkProps) {
  const markClass = size === "sm" ? "h-8 w-11" : "h-9 w-12";
  const textClass =
    size === "sm"
      ? "text-base font-extrabold tracking-[0.14em]"
      : "text-lg font-extrabold tracking-[0.16em]";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border",
          tone === "light"
            ? "border-white/25 bg-[#F8F4EE]"
            : "border-[#E5D9DD] bg-[#F8F4EE]",
          markClass
        )}
      >
        <img
          src="/unloop-home-logo.png"
          alt="UNLOOP logo"
          className="h-full w-full scale-[1.55] object-cover object-[50%_46%]"
          width={96}
          height={72}
        />
      </span>
      {showWordmark && (
        <span
          className={cn(
            "font-display uppercase leading-none",
            tone === "light" ? "text-[#F8F4EE]" : "text-[#681332]",
            textClass
          )}
        >
          UNLOOP
        </span>
      )}
    </span>
  );
}
