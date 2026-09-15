import React from 'react';
import { useScrollTriggeredCounter } from '../../hooks/useCounterAnimation';

interface CounterProps {
  targetValue: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
  decimals?: number;
}

const Counter: React.FC<CounterProps> = ({
  targetValue,
  suffix = '',
  prefix = '',
  duration = 2000,
  className = '',
  decimals = 0,
}) => {
  const { currentValue, elementRef } = useScrollTriggeredCounter(targetValue, {
    duration,
    triggerOnce: true,
  });

  const formatValue = (value: number): string => {
    if (decimals > 0) {
      return value.toFixed(decimals);
    }
    return Math.round(value).toString();
  };

  const formatNumber = (value: number): string => {
    const formatted = formatValue(value);
    
    // Add commas for thousands
    if (value >= 1000) {
      return formatted.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    return formatted;
  };

  return (
    <div ref={elementRef} className={className}>
      {prefix}{formatNumber(currentValue)}{suffix}
    </div>
  );
};

export default Counter;
