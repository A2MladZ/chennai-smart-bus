import React from 'react';

export default function Input({ label, className = '', ...props }) {
  return (
    <label className="block">
      {label ? <div className="text-xs font-semibold text-cream/75 mb-2">{label}</div> : null}
      <input
        className={`w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream placeholder:text-cream/45 focus:border-primary/50 focus:ring-primary/30 ${className}`}
        {...props}
      />
    </label>
  );
}

