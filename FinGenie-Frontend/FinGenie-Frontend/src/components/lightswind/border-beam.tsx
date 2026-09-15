import { cn } from "@/lib/utils";
import { useId } from "react";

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

export const BorderBeam = ({
  className,
  width,
  height,
  duration = 4,
  delay = 0,
  colorFrom = "#3b82f6",
  colorTo = "#8b5cf6",
  reverse = false,
  initialOffset = 0,
  borderThickness = 2,
  opacity = 1,
  glowIntensity = 8,
  beamBorderRadius = 8,
  pauseOnHover = false,
  speedMultiplier = 1,
  style,
}: BorderBeamProps) => {
  // Generate stable IDs once per component instance
  const gradientId = useId();
  const filterId = useId();
  
  // Calculate dimensions
  const effectiveWidth = width || 100;
  const effectiveHeight = height || 40;
  
  // Use pathLength=100 for consistent numeric calculations
  const pathLength = 100;
  const dashLength = 10; // 10% of pathLength
  const gapLength = pathLength - dashLength; // 90% gap
  
  // Calculate initial offset as numeric value (0-100 scale)
  const initialOffsetValue = pathLength - (initialOffset / 100) * pathLength;
  
  return (
    <div
      className={cn(
        "absolute inset-0 pointer-events-none overflow-hidden",
        pauseOnHover && "border-beam-pause-hover",
        className
      )}
      style={{
        inset: `calc(-1 * ${borderThickness}px)`,
        ...style
      }}
    >
      <svg
        className="absolute inset-0 w-full h-full"
        width="100%"
        height="100%"
        viewBox={`0 0 ${effectiveWidth + borderThickness * 2} ${effectiveHeight + borderThickness * 2}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorFrom} stopOpacity={0} />
            <stop offset="30%" stopColor={colorFrom} stopOpacity={opacity} />
            <stop offset="50%" stopColor={colorTo} stopOpacity={opacity} />
            <stop offset="70%" stopColor={colorFrom} stopOpacity={opacity} />
            <stop offset="100%" stopColor={colorTo} stopOpacity={0} />
          </linearGradient>
          <filter id={filterId}>
            <feGaussianBlur stdDeviation={glowIntensity / 4} result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/> 
            </feMerge>
          </filter>
        </defs>
        
        {/* Background stroke (invisible, for path calculation) */}
        <rect
          x={borderThickness}
          y={borderThickness}
          width={effectiveWidth}
          height={effectiveHeight}
          rx={beamBorderRadius}
          ry={beamBorderRadius}
          fill="none"
          stroke="transparent"
          strokeWidth={borderThickness}
          pathLength={pathLength}
        />
        
        {/* Animated beam stroke */}
        <rect
          x={borderThickness}
          y={borderThickness}
          width={effectiveWidth}
          height={effectiveHeight}
          rx={beamBorderRadius}
          ry={beamBorderRadius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={borderThickness}
          strokeDasharray={`${dashLength} ${gapLength}`}
          strokeDashoffset={reverse ? -initialOffsetValue : initialOffsetValue}
          filter={`url(#${filterId})`}
          pathLength={pathLength}
          style={{
            animation: `border-beam-travel ${duration / speedMultiplier}s linear infinite ${delay}s ${reverse ? 'reverse' : 'normal'}`,
            opacity: opacity
          }}
        />
        
        {/* Enhanced glow layer */}
        <rect
          x={borderThickness}
          y={borderThickness}
          width={effectiveWidth}
          height={effectiveHeight}
          rx={beamBorderRadius}
          ry={beamBorderRadius}
          fill="none"
          stroke={colorFrom}
          strokeWidth={borderThickness * 1.5}
          strokeOpacity={0.4}
          strokeDasharray={`${dashLength * 0.8} ${gapLength * 1.2}`}
          strokeDashoffset={reverse ? -initialOffsetValue : initialOffsetValue}
          filter={`url(#${filterId})`}
          pathLength={pathLength}
          style={{
            animation: `border-beam-travel ${duration / speedMultiplier}s linear infinite ${delay}s ${reverse ? 'reverse' : 'normal'}`,
            opacity: opacity * 0.6
          }}
        />
      </svg>
    </div>
  );
};