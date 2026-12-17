import logo from "@/assets/banknova-mark.png";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  imgClassName?: string;
  textClassName?: string;
  /** Use lighter wordmark colors on dark backgrounds (e.g. obsidian panels). */
  variant?: "default" | "onDark";
  showTagline?: boolean;
};

/** BankNova mark + two-tone wordmark. */
export function BrandLogo({
  className,
  imgClassName,
  textClassName,
  variant = "default",
}: BrandLogoProps) {
  const bankClass =
    variant === "onDark" ? "text-white" : "text-[#1D1D1F]";
  const novaClass =
    variant === "onDark" ? "text-[#64B5F6]" : "text-[#0071E3]";

  return (
    <span
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="BankNova — Banking · Innovation · Trust"
    >
      <img
        src={logo}
        alt=""
        className={cn(
          "h-9 w-9 shrink-0 bg-transparent object-contain",
          imgClassName,
        )}
      />
      <span
        className={cn(
          "font-display text-xl font-semibold tracking-[-0.03em] leading-none",
          textClassName,
        )}
      >
        <span className={bankClass}>Bank</span>
        <span className={novaClass}>Nova</span>
      </span>
    </span>
  );
}

export { logo as banknovaLogoSrc };
