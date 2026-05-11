import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import GlassCard from '../components/ui/GlassCard';

export default function Landing() {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="inline-flex items-center gap-2 rounded-full border border-cream/15 bg-cream/8 px-3 py-1 text-xs text-cream/80">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Real-time bus tracking • Booking • QR tickets
              </div>
              <h1 className="mt-5 text-4xl sm:text-5xl font-semibold tracking-tight text-cream">
                Chennai Smart Bus
              </h1>
              <p className="mt-4 text-cream/75 text-base sm:text-lg leading-relaxed">
                A modern glassmorphism dashboard for Chennai city buses — simulated live GPS markers, ETA, occupancy,
                route timelines, and quick bookings with downloadable QR tickets.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button>Explore the Platform</Button>
                </Link>
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3">
                {[
                  { t: 'Live Map', d: 'Moving buses + routes' },
                  { t: 'Smart Search', d: 'Fare + seat availability' },
                  { t: 'Instant Booking', d: 'Seat picker + QR ticket' },
                  { t: 'Admin Control', d: 'Analytics + management' }
                ].map((x) => (
                  <div key={x.t} className="glass rounded-3xl p-4 hover:brightness-110 transition">
                    <div className="text-sm font-semibold text-cream">{x.t}</div>
                    <div className="text-xs text-cream/65 mt-1">{x.d}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          <div className="lg:justify-self-end w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="glass-strong rounded-3xl p-6 sm:p-7 ring-palette"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-cream">Control Center Preview</div>
                  <div className="text-xs text-cream/60 mt-1">Live occupancy + delays + ETA widgets</div>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-sage/35 to-teal/30 animate-floaty" />
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <GlassCard className="p-4">
                  <div className="text-xs text-cream/70">Active Buses</div>
                  <div className="mt-2 text-3xl font-semibold text-cream">7</div>
                  <div className="mt-1 text-xs text-cream/60">Streaming every second</div>
                </GlassCard>
                <GlassCard className="p-4">
                  <div className="text-xs text-cream/70">Avg ETA</div>
                  <div className="mt-2 text-3xl font-semibold text-cream">6m</div>
                  <div className="mt-1 text-xs text-cream/60">Auto-adjusts for delays</div>
                </GlassCard>
                <GlassCard className="p-4 sm:col-span-2">
                  <div className="text-xs text-cream/70">Signature Palette</div>
                  <div className="mt-3 flex gap-2">
                    {[
                      ['#C94B4B', 'primary'],
                      ['#EAE3C3', 'cream'],
                      ['#98B6A1', 'sage'],
                      ['#3B7B7A', 'teal'],
                      ['#414643', 'dark']
                    ].map(([c, k]) => (
                      <div
                        key={k}
                        className="h-10 flex-1 rounded-2xl border border-cream/15"
                        style={{ background: c }}
                        title={k}
                      />
                    ))}
                  </div>
                </GlassCard>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="mt-14 text-center text-xs text-cream/55">
          Built with React + Vite • Express • MySQL • Leaflet • Socket.IO • JWT
        </div>
      </div>
    </div>
  );
}

