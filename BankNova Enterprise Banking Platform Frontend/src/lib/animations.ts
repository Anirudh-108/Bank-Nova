import type { Variants } from "framer-motion";

/**
 * Apple-inspired motion curves:
 * Quintic ease-out (`appleEase`) glides smoothly to rest with zero overshoot.
 */
export const APPLE_EASE = [0.22, 1, 0.36, 1] as const;
export const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 36,
  mass: 0.9,
};

export const easings = {
  easeOut: APPLE_EASE,
  bounce: APPLE_EASE,
  apple: APPLE_EASE,
};

export const fadeInVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.72, ease: APPLE_EASE },
  },
};

export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: APPLE_EASE },
  },
};

export const scaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.65, ease: APPLE_EASE },
  },
};

export const heroTextVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: APPLE_EASE },
  },
};

export const createAccessibleVariants = (variants: Variants): Variants => {
  if (typeof window === "undefined") return variants;
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (!prefersReduced) return variants;

  return {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.01 } },
  };
};

export const defaultViewport = { once: true, amount: 0.2 };
export const smallViewport = { once: true, amount: 0.1 };
export const largeViewport = { once: true, amount: 0.15 };
