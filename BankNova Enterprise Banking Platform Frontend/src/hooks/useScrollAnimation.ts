import { useInView, type UseInViewOptions } from "framer-motion";
import { useRef, type RefObject } from "react";
import type { Variants } from "framer-motion";
import {
  createAccessibleVariants,
  defaultViewport,
  fadeInVariants,
  heroTextVariants,
  largeViewport,
  scaleVariants,
  slideUpVariants,
  smallViewport,
} from "@/lib/animations";

export type AnimationType = "fadeIn" | "slideUp" | "scale" | "hero";
export type ViewportSize = "small" | "default" | "large";

export interface UseScrollAnimationOptions {
  animationType?: AnimationType;
  viewportSize?: ViewportSize;
  threshold?: number;
  triggerOnce?: boolean;
  margin?: string;
}

export interface ScrollAnimationReturn {
  ref: RefObject<HTMLDivElement>;
  inView: boolean;
  variants: Variants;
  viewport: UseInViewOptions;
  initial: string;
  animate: string;
}

const variantMap: Record<AnimationType, Variants> = {
  fadeIn: fadeInVariants,
  slideUp: slideUpVariants,
  scale: scaleVariants,
  hero: heroTextVariants,
};

export const useScrollAnimation = (
  options: UseScrollAnimationOptions = {},
): ScrollAnimationReturn => {
  const {
    animationType = "fadeIn",
    viewportSize = "default",
    threshold = 0.3,
    triggerOnce = true,
    margin = "0px 0px -80px 0px",
  } = options;

  const ref = useRef<HTMLDivElement>(null);

  const base =
    viewportSize === "small"
      ? smallViewport
      : viewportSize === "large"
        ? largeViewport
        : defaultViewport;

  const viewportConfig: UseInViewOptions = {
    ...base,
    amount: threshold,
    once: triggerOnce,
    margin: margin as UseInViewOptions["margin"],
  };

  const inView = useInView(ref, viewportConfig);

  return {
    ref,
    inView,
    variants: createAccessibleVariants(variantMap[animationType]),
    viewport: viewportConfig,
    initial: "hidden",
    animate: inView ? "visible" : "hidden",
  };
};

export const useStaggerAnimation = (
  options: UseScrollAnimationOptions = {},
) => {
  const {
    threshold = 0.25,
    triggerOnce = true,
    margin = "0px 0px -80px 0px",
  } = options;

  const ref = useRef<HTMLDivElement>(null);

  const viewportConfig: UseInViewOptions = {
    once: triggerOnce,
    amount: threshold,
    margin: margin as UseInViewOptions["margin"],
  };

  const inView = useInView(ref, viewportConfig);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.15 },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0, 0, 0.2, 1] },
    },
  };

  return {
    container: {
      ref,
      variants: createAccessibleVariants(containerVariants),
      initial: "hidden" as const,
      animate: (inView ? "visible" : "hidden") as "visible" | "hidden",
      viewport: viewportConfig,
    },
    item: {
      variants: createAccessibleVariants(itemVariants),
    },
  };
};
