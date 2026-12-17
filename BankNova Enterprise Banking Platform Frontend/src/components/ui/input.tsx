import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-2xl border border-black/[0.09] bg-[#F5F5F7]/65 px-4 py-2 text-sm text-[#1D1D1F] transition-all duration-200 placeholder:text-[#86868B] hover:border-black/[0.16] hover:bg-white focus-visible:border-[#0071E3] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0071E3]/12 disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:opacity-60",
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = "Input";

export { Input };
