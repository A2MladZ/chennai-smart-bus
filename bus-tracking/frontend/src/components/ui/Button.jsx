import React from 'react';
import { motion } from 'framer-motion';

export default function Button({ variant = 'primary', className = '', ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/40';
  const variants = {
    primary:
      'bg-gradient-to-r from-primary to-teal text-cream shadow-soft hover:shadow-glass hover:brightness-110 active:scale-[0.98]',
    ghost: 'bg-cream/10 text-cream hover:bg-cream/15 border border-cream/15',
    danger: 'bg-primary/20 text-cream border border-primary/30 hover:bg-primary/25'
  };

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={`${base} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    />
  );
}

