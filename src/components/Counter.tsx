import React, { useState, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';

interface CounterProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  useGrouping?: boolean;
  decimals?: number;
}

const Counter: React.FC<CounterProps> = ({
  end,
  duration = 2,
  prefix = '',
  suffix = '',
  className = '',
  useGrouping = true,
  decimals = 0,
}) => {
  const [count, setCount] = useState(0);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  
  // Format the number based on locale and options
  const formatNumber = (num: number) => {
    return num.toLocaleString(undefined, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping,
    });
  };

  useEffect(() => {
    let startTime: number | null = null;
    let animationFrame: number;
    
    // Only start counting when the component is in view
    if (!isInView) return;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      // Apply easing for a more natural feel - ease out cubic
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      
      setCount(Math.floor(easedProgress * end));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    
    animationFrame = requestAnimationFrame(animate);
    
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, isInView]);

  return (
    <motion.span
      ref={ref}
      className={className}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
      transition={{
        type: "spring" as const,
        stiffness: 300,
        damping: 20,
        delay: 0.2
      }}
    >
      {prefix}{formatNumber(count)}{suffix}
    </motion.span>
  );
};

export default Counter;
