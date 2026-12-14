import type * as React from "react";
import { cn } from "@/lib/utils";

interface BorderBeamProps {
  className?: string;
  width?: number;
  height?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  reverse?: boolean;
  initialOffset?: number;
  borderThickness?: number;
  opacity?: number;
  glowIntensity?: number;
  beamBorderRadius?: number;
  pauseOnHover?: boolean;
  speedMultiplier?: number;
  style?: React.CSSProperties;
}

/**
 * Responsive border beam using CSS mask + rotating conic-gradient.
 * Automatically hugs any element's exact width, height, and border-radius.
 */
export function BorderBeam({
  className,
  duration = 9,
  delay = 0,
  colorFrom = "#0B5CAD",
  colorTo = "#1A6FDB",
  reverse = false,
  borderThickness = 2,
  opacity = 1,
  beamBorderRadius,
  speedMultiplier = 1,
  style,
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -inset-px overflow-hidden",
        className,
      )}
      style={{
        borderRadius: beamBorderRadius ?? "inherit",
        padding: borderThickness,
        opacity,
        WebkitMask:
          "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
        WebkitMaskComposite: "xor",
        mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        ...style,
      }}
    >
      <div className="absolute left-1/2 top-1/2 h-[200vmax] w-[200vmax] -translate-x-1/2 -translate-y-1/2">
        <div
          className="h-full w-full animate-spin"
          style={{
            animationDuration: `${duration / speedMultiplier}s`,
            animationDelay: `${delay}s`,
            animationDirection: reverse ? "reverse" : "normal",
            background: `conic-gradient(from 0deg, transparent 0deg 332deg, ${colorFrom} 348deg, ${colorTo} 357deg, transparent 360deg)`,
          }}
        />
      </div>
    </div>
  );
}
