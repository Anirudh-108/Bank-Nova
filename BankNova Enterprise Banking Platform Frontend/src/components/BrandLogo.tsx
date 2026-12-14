import logo from "@/assets/banknova-mark.png";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  imgClassName?: string;
  textClassName?: string;
  /** Use lighter wordmark colors on dark backgrounds (e.g. footer). */
  variant?: "default" | "onDark";
  showTagline?: boolean;
};

/** BankNova mark + two-tone wordmark (Bank = dark blue, Nova = light blue). */
export function BrandLogo({
  className,
  imgClassName,
  textClassName,
  variant = "default",
}: BrandLogoProps) {
  const bankClass =
    variant === "onDark" ? "text-[#7EB6E8]" : "text-brand-premium";
  const novaClass =
    variant === "onDark" ? "text-[#B8D9F5]" : "text-brand";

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
          "font-outfit text-xl font-semibold tracking-tight leading-none",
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
