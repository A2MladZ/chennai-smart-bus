import React from 'react';

export default function Badge({ tone = 'teal', children }) {
  const tones = {
    teal: 'bg-teal/20 border-teal/35 text-cream',
    sage: 'bg-sage/18 border-sage/35 text-cream',
    primary: 'bg-primary/18 border-primary/35 text-cream',
    neutral: 'bg-cream/10 border-cream/15 text-cream/90'
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs border ${tones[tone] || tones.neutral}`}>
      {children}
    </span>
  );
}

