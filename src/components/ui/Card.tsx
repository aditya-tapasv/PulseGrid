'use client';

import React from 'react';
import styles from './Card.module.css';
import { clsx } from 'clsx';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends HTMLMotionProps<'div'> {
  variant?: 'glass' | 'liquid';
  glow?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'glass', glow = false, children, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={clsx(
          styles.card,
          variant === 'glass' ? styles.glass : styles.liquid,
          glow && styles.glow,
          className
        )}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.25, 0.4, 0, 1] }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';
