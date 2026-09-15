import type { Variants } from "framer-motion";

// Define our own Transition type to match what we need
export interface Transition {
  type?: string;
  delay?: number;
  duration?: number;
  ease?: string | readonly number[] | number[];
  times?: number[];
  repeatDelay?: number;
  repeat?: number;
  staggerChildren?: number;
  delayChildren?: number;
  willChange?: string;
}

// Easing functions for consistent animation feel
export const easings = {
  easeInOut: [0.4, 0, 0.2, 1],
  easeOut: [0, 0, 0.2, 1],
  easeIn: [0.4, 0, 1, 1],
  bounce: [0.68, -0.55, 0.265, 1.55],
  elastic: [0.175, 0.885, 0.32, 1.275],
} as const;

// Common durations for consistent timing
export const durations = {
  fast: 0.3,
  normal: 0.5,
  slow: 0.8,
  verySlow: 1.2,
} as const;

// Base animation variants
export const fadeInVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeOut,
    },
  },
};

export const slideUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 60,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: durations.slow,
      ease: easings.bounce,
    },
  },
};

export const slideInLeftVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -60,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeOut,
    },
  },
};

export const slideInRightVariants: Variants = {
  hidden: {
    opacity: 0,
    x: 60,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeOut,
    },
  },
};

export const scaleVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: durations.normal,
      ease: easings.elastic,
    },
  },
};

export const glowVariants: Variants = {
  hidden: {
    opacity: 0,
    boxShadow: "0 0 0 rgba(255, 90, 72, 0)",
  },
  visible: {
    opacity: 1,
    boxShadow: "0 0 20px rgba(255, 90, 72, 0.3)",
    transition: {
      duration: durations.slow,
      ease: easings.easeOut,
    },
  },
};

// Stagger container variants
export const staggerContainerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
      duration: durations.fast,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 30,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeOut,
    },
  },
};

// Floating/hover animation for accent elements
export const floatingVariants: Variants = {
  initial: {
    y: 0,
  },
  animate: {
    y: [-10, 10, -10],
    transition: {
      duration: 4,
      repeat: Infinity,
      ease: easings.easeInOut,
    },
  },
};

// Specialized variants for different use cases
export const heroTextVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 50,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: durations.slow,
      ease: easings.easeOut,
    },
  },
};

export const cardVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 40,
    scale: 0.95,
    rotateX: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: {
      duration: durations.normal,
      ease: easings.easeOut,
    },
  },
};

export const statsVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.5,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: durations.normal,
      ease: easings.bounce,
    },
  },
};

export const iconVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0,
    rotate: -180,
  },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      duration: durations.normal,
      ease: easings.elastic,
    },
  },
};

// Chart and data visualization variants
export const chartVariants: Variants = {
  hidden: {
    opacity: 0,
    scaleY: 0,
  },
  visible: {
    opacity: 1,
    scaleY: 1,
    transition: {
      duration: durations.slow,
      ease: easings.easeOut,
    },
  },
};

// Message bubble variants for chat
export const messageBubbleVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: durations.fast,
      ease: easings.easeOut,
    },
  },
};

// Utility function to create custom stagger delays
export const createStaggerDelay = (index: number, baseDelay = 0.1) => ({
  transition: {
    delay: index * baseDelay,
  },
});

// Accessibility-aware animation utility
export const createAccessibleVariants = (baseVariants: Variants): Variants => {
  const prefersReducedMotion = typeof window !== 'undefined' 
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
    : false;

  if (prefersReducedMotion) {
    return {
      hidden: { opacity: 0 },
      visible: { 
        opacity: 1,
        transition: { duration: 0.01 }
      },
    };
  }

  return baseVariants;
};

// Common viewport settings for performance optimization
export const defaultViewport = {
  once: true,
  amount: 0.3,
  margin: "0px 0px -100px 0px",
} as const;

export const smallViewport = {
  once: true,
  amount: 0.1,
  margin: "0px 0px -50px 0px",
} as const;

export const largeViewport = {
  once: true,
  amount: 0.5,
  margin: "0px 0px -200px 0px",
} as const;

// Performance-optimized transition configs
export const performanceTransition: Transition = {
  duration: durations.normal,
  ease: easings.easeOut,
  // Optimize for GPU acceleration
  willChange: "transform, opacity",
};

// Presets for common animation combinations
export const animationPresets = {
  // For hero sections
  hero: {
    variants: heroTextVariants,
    viewport: largeViewport,
    transition: performanceTransition,
  },
  
  // For feature cards
  card: {
    variants: cardVariants,
    viewport: defaultViewport,
    transition: performanceTransition,
  },
  
  // For statistics and numbers
  stats: {
    variants: statsVariants,
    viewport: defaultViewport,
    transition: performanceTransition,
  },
  
  // For icons and small elements
  icon: {
    variants: iconVariants,
    viewport: smallViewport,
    transition: performanceTransition,
  },
  
  // For chat messages
  message: {
    variants: messageBubbleVariants,
    viewport: smallViewport,
    transition: performanceTransition,
  },
  
  // For charts and data viz
  chart: {
    variants: chartVariants,
    viewport: defaultViewport,
    transition: performanceTransition,
  },
  
  // For staggered lists
  staggerContainer: {
    variants: staggerContainerVariants,
    viewport: defaultViewport,
    transition: performanceTransition,
  },
  
  staggerItem: {
    variants: staggerItemVariants,
    viewport: smallViewport,
    transition: performanceTransition,
  },
} as const;