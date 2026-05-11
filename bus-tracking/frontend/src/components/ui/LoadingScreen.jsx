import React from 'react';
import { motion } from 'framer-motion';

export default function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-strong ring-palette rounded-3xl p-10 w-full max-w-md"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-semibold tracking-tight text-cream">Chennai Smart Bus</div>
            <div className="text-sm text-cream/70 mt-1">Warming up live tracking & dashboard…</div>
          </div>
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary/40 to-teal/35 animate-floaty" />
        </div>
        <div className="mt-7 h-2 rounded-full bg-cream/10 overflow-hidden">
          <div className="h-full w-2/3 bg-gradient-to-r from-primary to-teal animate-shimmer bg-[length:200%_200%]" />
        </div>
      </motion.div>
    </div>
  );
}

