import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[-0.005em] transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#0071E3]/15 bg-[#EBF4FF] text-[#0051A8]",
        success: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700",
        warning: "border-amber-500/20 bg-amber-500/10 text-amber-800",
        danger: "border-rose-500/20 bg-rose-500/10 text-rose-700",
        neutral: "border-black/[0.07] bg-[#F5F5F7] text-[#6E6E73]",
        navy: "border-black/10 bg-[#1D1D1F] text-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
