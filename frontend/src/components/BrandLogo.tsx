import logo from "@/assets/banknova-logo.png";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  imgClassName?: string;
  showTagline?: boolean;
};

/** Official BankNova mark (icon + wordmark). */
export function BrandLogo({
  className,
  imgClassName,
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center", className)}>
      <img
        src={logo}
        alt="BankNova — Banking · Innovation · Trust"
        className={cn(
          "h-10 w-auto max-w-[220px] object-contain object-left",
          imgClassName,
        )}
      />
    </span>
  );
}

export { logo as banknovaLogoSrc };
