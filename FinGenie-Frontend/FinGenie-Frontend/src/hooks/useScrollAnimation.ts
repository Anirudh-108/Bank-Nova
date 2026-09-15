import { useInView, type UseInViewOptions } from "framer-motion";
import { useRef } from "react";
import type { RefObject } from "react";
import type { Variants } from "framer-motion";
import { 
  defaultViewport,
  smallViewport,
  largeViewport,
  createAccessibleVariants 
} from "../lib/animations";

// Animation types for better type safety
export type AnimationType = 
  | 'fadeIn' 
  | 'slideUp' 
  | 'slideInLeft' 
  | 'slideInRight' 
  | 'scale' 
  | 'glow' 
  | 'hero' 
  | 'card' 
  | 'stats' 
  | 'icon' 
  | 'message' 
  | 'chart';

export type ViewportSize = 'small' | 'default' | 'large';

// Options interface for the hook
export interface UseScrollAnimationOptions {
  /** Animation type - controls which animation variant to use */
  animationType?: AnimationType;
  /** Custom animation variants - overrides animationType */
  variants?: Variants;
  /** Viewport configuration - controls when animation triggers */
  viewport?: UseInViewOptions;
  /** Viewport size preset */
  viewportSize?: ViewportSize;
  /** Whether to respect user's reduced motion preference */
  respectMotionPreference?: boolean;
  /** Custom threshold for triggering animation (0-1) */
  threshold?: number;
  /** Whether animation should trigger only once */
  triggerOnce?: boolean;
  /** Custom margin for triggering animation */
  margin?: string;
  /** Enable debug mode - logs when elements come into view */
  debug?: boolean;
}

// Return type for the hook
export interface ScrollAnimationReturn {
  /** Ref to attach to the element you want to animate */
  ref: RefObject<HTMLDivElement>;
  /** Whether the element is currently in view */
  inView: boolean;
  /** Animation variants to use with motion components */
  variants: Variants;
  /** Viewport configuration for Framer Motion */
  viewport: UseInViewOptions;
  /** Initial animation state */
  initial: string;
  /** Animate state when in view */
  animate: string;
}

/**
 * Custom hook for scroll-triggered animations using Framer Motion's useInView
 * 
 * @example
 * ```tsx
 * const animation = useScrollAnimation({ 
 *   animationType: 'fadeIn',
 *   viewportSize: 'default'
 * });
 * 
 * return (
 *   <motion.div
 *     ref={animation.ref}
 *     variants={animation.variants}
 *     initial={animation.initial}
 *     animate={animation.animate}
 *     viewport={animation.viewport}
 *   >
 *     Content here
 *   </motion.div>
 * );
 * ```
 */
export const useScrollAnimation = (
  options: UseScrollAnimationOptions = {}
): ScrollAnimationReturn => {
  const {
    animationType = 'fadeIn',
    variants: customVariants,
    viewport: customViewport,
    viewportSize = 'default',
    respectMotionPreference = true,
    threshold = 0.3,
    triggerOnce = true,
    margin = "0px 0px -100px 0px",
    debug = false,
  } = options;

  const ref = useRef<HTMLDivElement>(null);

  // Get viewport configuration based on size
  const getViewportConfig = (): UseInViewOptions => {
    if (customViewport) return customViewport;

    const baseConfig = {
      small: smallViewport,
      default: defaultViewport,
      large: largeViewport,
    }[viewportSize];

    return {
      ...baseConfig,
      amount: threshold,
      once: triggerOnce,
      margin: margin as any,
    };
  };

  const viewportConfig = getViewportConfig();

  // Use Framer Motion's useInView hook
  const inView = useInView(ref, {
    ...viewportConfig,
    // Add debug callback if debug mode is enabled
    ...(debug && {
      onInViewChange: (inView: boolean) => {
        console.log(`Element ${animationType} is ${inView ? 'in' : 'out of'} view`);
      },
    }),
  });

  // Get animation variants
  const getAnimationVariants = (): Variants => {
    if (customVariants) {
      return respectMotionPreference 
        ? createAccessibleVariants(customVariants)
        : customVariants;
    }

    // Import variants dynamically to avoid circular imports
    const variantMap: Record<AnimationType, () => Promise<Variants>> = {
      fadeIn: async () => (await import('../lib/animations')).fadeInVariants,
      slideUp: async () => (await import('../lib/animations')).slideUpVariants,
      slideInLeft: async () => (await import('../lib/animations')).slideInLeftVariants,
      slideInRight: async () => (await import('../lib/animations')).slideInRightVariants,
      scale: async () => (await import('../lib/animations')).scaleVariants,
      glow: async () => (await import('../lib/animations')).glowVariants,
      hero: async () => (await import('../lib/animations')).heroTextVariants,
      card: async () => (await import('../lib/animations')).cardVariants,
      stats: async () => (await import('../lib/animations')).statsVariants,
      icon: async () => (await import('../lib/animations')).iconVariants,
      message: async () => (await import('../lib/animations')).messageBubbleVariants,
      chart: async () => (await import('../lib/animations')).chartVariants,
    };

    // For synchronous usage, we'll use a fallback approach
    const fallbackVariants: Variants = {
      hidden: { 
        opacity: 0, 
        y: animationType.includes('slide') ? 30 : 0,
        x: animationType === 'slideInLeft' ? -30 : animationType === 'slideInRight' ? 30 : 0,
        scale: animationType === 'scale' || animationType === 'stats' || animationType === 'icon' ? 0.8 : 1,
      },
      visible: { 
        opacity: 1, 
        y: 0,
        x: 0,
        scale: 1,
        transition: { 
          duration: animationType === 'hero' ? 0.8 : 0.5,
          ease: animationType === 'slideUp' || animationType === 'stats' || animationType === 'icon' 
            ? [0.68, -0.55, 0.265, 1.55] 
            : [0, 0, 0.2, 1],
        },
      },
    };

    return respectMotionPreference 
      ? createAccessibleVariants(fallbackVariants)
      : fallbackVariants;
  };

  const animationVariants = getAnimationVariants();

  return {
    ref,
    inView,
    variants: animationVariants,
    viewport: viewportConfig,
    initial: "hidden",
    animate: inView ? "visible" : "hidden",
  };
};

/**
 * Hook specifically for stagger animations
 * 
 * @example
 * ```tsx
 * const containerAnimation = useStaggerAnimation();
 * const itemAnimation = useScrollAnimation({ animationType: 'fadeIn' });
 * 
 * return (
 *   <motion.div {...containerAnimation}>
 *     {items.map((item, index) => (
 *       <motion.div key={item.id} {...itemAnimation} custom={index}>
 *         {item.content}
 *       </motion.div>
 *     ))}
 *   </motion.div>
 * );
 * ```
 */
export const useStaggerAnimation = (options: UseScrollAnimationOptions = {}) => {
  const {
    viewport: customViewport,
    viewportSize = 'default',
    respectMotionPreference = true,
    threshold = 0.3,
    triggerOnce = true,
    margin = "0px 0px -100px 0px",
  } = options;

  const ref = useRef<HTMLDivElement>(null);

  const viewportConfig = customViewport || {
    once: triggerOnce,
    amount: threshold,
    margin: margin as any,
  };

  const inView = useInView(ref, viewportConfig);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0, 0, 0.2, 1],
      },
    },
  };

  return {
    container: {
      ref,
      variants: respectMotionPreference ? createAccessibleVariants(containerVariants) : containerVariants,
      initial: "hidden",
      animate: inView ? "visible" : "hidden",
      viewport: viewportConfig,
    },
    item: {
      variants: respectMotionPreference ? createAccessibleVariants(itemVariants) : itemVariants,
    },
  };
};

/**
 * Simplified hook for common use cases
 * 
 * @example
 * ```tsx
 * const fadeIn = useSimpleScrollAnimation('fadeIn');
 * const slideUp = useSimpleScrollAnimation('slideUp', { threshold: 0.5 });
 * 
 * return (
 *   <>
 *     <motion.div {...fadeIn}>Fade in content</motion.div>
 *     <motion.div {...slideUp}>Slide up content</motion.div>
 *   </>
 * );
 * ```
 */
export const useSimpleScrollAnimation = (
  animationType: AnimationType,
  options: Omit<UseScrollAnimationOptions, 'animationType'> = {}
) => {
  const animation = useScrollAnimation({ animationType, ...options });

  return {
    ref: animation.ref,
    variants: animation.variants,
    initial: animation.initial,
    animate: animation.animate,
    viewport: animation.viewport,
    whileInView: "visible", // For direct use with whileInView prop
  };
};

export default useScrollAnimation;