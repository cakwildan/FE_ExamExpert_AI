import type { Variants } from 'framer-motion';

/**
 * Global animation variants for consistent UI animations across the app
 */

// Fade in animation with optional Y offset
export const fadeInUp = (delay: number = 0, duration: number = 0.5): Variants => ({
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      delay,
      duration,
      ease: "easeOut"
    }
  }
});

// Staggered children container
export const staggerContainer = (staggerChildren: number = 0.1, delayChildren: number = 0): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren,
      staggerChildren
    }
  }
});

// Spring animation for UI elements
export const springUp = (delay: number = 0): Variants => ({
  hidden: { y: 50, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 300,
      damping: 20,
      delay
    }
  }
});

// Hover effect for cards and buttons
export const hoverScale = {
  initial: {
    scale: 1
  },
  hover: {
    scale: 1.05,
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 10
    }
  },
  tap: {
    scale: 0.98
  }
};

// Typewriter effect for headings
export const typewriter = (delay: number = 0): Variants => ({
  hidden: { width: 0, opacity: 0 },
  visible: {
    width: "100%",
    opacity: 1,
    transition: {
      delay,
      type: "tween" as const,
      duration: 1,
      ease: "easeInOut"
    }
  }
});

// Item bounce animation for statistics
export const statsBounce = (delay: number = 0): Variants => ({
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      delay,
      type: "spring" as const,
      stiffness: 200,
      damping: 10
    }
  }
});

// Subtle float animation for images or cards
export const floatAnimation = {
  initial: { y: 0 },
  animate: {
    y: [0, -10, 0],
    transition: {
      duration: 4,
      repeat: Infinity,
      repeatType: "reverse" as const,
      ease: "easeInOut" as const
    }
  }
};

// Error alert animation
export const errorAnimation = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 25
    }
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: {
      duration: 0.2
    }
  }
};

// Form input focus animation
export const formControlAnimation = {
  focus: {
    scale: 1.02,
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 25
    }
  },
  blur: {
    scale: 1,
    boxShadow: '0 0px 0px rgba(0,0,0,0)',
    transition: {
      type: "spring" as const,
      stiffness: 400,
      damping: 25
    }
  }
};

// Magnetic button effect helpers
export const magneticButtonEffect = (e: React.MouseEvent<HTMLElement>, amplify: number = 1) => {
  const button = e.currentTarget;
  const rect = button.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const centerX = rect.width / 2;
  const centerY = rect.height / 2;
  
  const distanceX = (x - centerX) * 0.2 * amplify;
  const distanceY = (y - centerY) * 0.2 * amplify;
  
  button.style.transform = `translate(${distanceX}px, ${distanceY}px)`;
};

export const resetMagneticEffect = (e: React.MouseEvent<HTMLElement>) => {
  const button = e.currentTarget;
  button.style.transform = 'translate(0, 0)';
};
