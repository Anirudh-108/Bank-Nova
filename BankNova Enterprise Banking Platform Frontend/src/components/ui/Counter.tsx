import { useScrollTriggeredCounter } from "@/hooks/useCounterAnimation";

interface CounterProps {
  targetValue: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
  decimals?: number;
}

export default function Counter({
  targetValue,
  suffix = "",
  prefix = "",
  duration = 2000,
  className = "",
  decimals = 0,
}: CounterProps) {
  const { currentValue, elementRef } = useScrollTriggeredCounter(targetValue, {
    duration,
    triggerOnce: true,
  });

  const formatNumber = (value: number): string => {
    const formatted =
      decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
    if (value >= 1000) {
      const [whole, fraction] = formatted.split(".");
      const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      return fraction ? `${withCommas}.${fraction}` : withCommas;
    }
    return formatted;
  };

  return (
    <div ref={elementRef} className={className}>
      {prefix}
      {formatNumber(currentValue)}
      {suffix}
    </div>
  );
}
