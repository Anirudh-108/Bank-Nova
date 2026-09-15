import { useState, useEffect, useRef } from 'react';

interface UseCounterAnimationOptions {
  targetValue: number;
  duration?: number;
  startValue?: number;
  easing?: (t: number) => number;
  triggerOnce?: boolean;
}

export const useCounterAnimation = ({
  targetValue,
  duration = 2000,
  startValue = 0,
  easing = (t: number) => t * (2 - t), // easeOutQuad
  triggerOnce = true,
}: UseCounterAnimationOptions) => {
  const [currentValue, setCurrentValue] = useState(startValue);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>();

  const startAnimation = () => {
    if (hasAnimated && triggerOnce) return;
    
    setIsAnimating(true);
    setHasAnimated(true);
    startTimeRef.current = performance.now();

    const animate = (currentTime: number) => {
      if (!startTimeRef.current) return;

      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easing(progress);
      
      const newValue = startValue + (targetValue - startValue) * easedProgress;
      setCurrentValue(newValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setCurrentValue(targetValue);
        setIsAnimating(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  const reset = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    setCurrentValue(startValue);
    setIsAnimating(false);
    setHasAnimated(false);
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return {
    currentValue,
    isAnimating,
    hasAnimated,
    startAnimation,
    reset,
  };
};

export const useScrollTriggeredCounter = (
  targetValue: number,
  options?: Omit<UseCounterAnimationOptions, 'targetValue'>
) => {
  const [isInView, setIsInView] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const counter = useCounterAnimation({
    targetValue,
    ...options,
  });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counter.hasAnimated) {
          setIsInView(true);
          counter.startAnimation();
        }
      },
      {
        threshold: 0.3,
        rootMargin: '0px 0px -50px 0px',
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [counter]);

  return {
    ...counter,
    elementRef,
    isInView,
  };
};
