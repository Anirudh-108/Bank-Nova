import { useEffect, useRef, useState } from "react";

interface UseCounterAnimationOptions {
  targetValue: number;
  duration?: number;
  startValue?: number;
  triggerOnce?: boolean;
}

export const useCounterAnimation = ({
  targetValue,
  duration = 2000,
  startValue = 0,
  triggerOnce = true,
}: UseCounterAnimationOptions) => {
  const [currentValue, setCurrentValue] = useState(startValue);
  const [hasAnimated, setHasAnimated] = useState(false);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>();

  const startAnimation = () => {
    if (hasAnimated && triggerOnce) return;

    setHasAnimated(true);
    startTimeRef.current = performance.now();

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) return;

      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = progress * (2 - progress);

      setCurrentValue(startValue + (targetValue - startValue) * eased);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setCurrentValue(targetValue);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return { currentValue, hasAnimated, startAnimation };
};

export const useScrollTriggeredCounter = (
  targetValue: number,
  options?: Omit<UseCounterAnimationOptions, "targetValue">,
) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const counter = useCounterAnimation({ targetValue, ...options });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counter.hasAnimated) {
          counter.startAnimation();
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -50px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [counter]);

  return { ...counter, elementRef };
};
