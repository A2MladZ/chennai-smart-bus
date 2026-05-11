import React from 'react';
import { NavLink } from 'react-router-dom';
import GlassCard from '../ui/GlassCard';
import { useAuth } from '../../state/auth';

const linkBase =
  'flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-all border';

function NavItem({ to, label, meta }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `${linkBase} ${
          isActive
            ? 'bg-cream/12 border-primary/35 shadow-soft'
            : 'bg-cream/6 border-cream/12 hover:bg-cream/10 hover:border-cream/18'
        }`
      }
    >
      <span className="text-cream">{label}</span>
      {meta ? <span className="text-[11px] text-cream/60">{meta}</span> : null}
    </NavLink>
  );
}

export default function Sidebar() {
  const { isAdmin } = useAuth();
  return (
    <div className="lg:sticky lg:top-28 h-fit space-y-4">
      <GlassCard className="p-4">
        <div className="text-xs font-semibold text-cream/70 mb-3">Navigate</div>
        <div className="space-y-2">
          <NavItem to="/app" label="Dashboard" meta="Overview" />
          <NavItem to="/app/live" label="Live Tracking" meta="Map + ETA" />
          <NavItem to="/app/search" label="Search Buses" meta="Fare + seats" />
          <NavItem to="/app/plan" label="Route Planner" meta="Stops" />
          <NavItem to="/app/history" label="Booking History" meta="Tickets" />
          <NavItem to="/app/profile" label="Profile" meta="Account" />
          {isAdmin ? <NavItem to="/admin" label="Admin Dashboard" meta="Control" /> : null}
        </div>
      </GlassCard>

      <GlassCard className="p-4">
        <div className="text-xs font-semibold text-cream/70">Chennai Pulse</div>
        <div className="mt-2 text-sm text-cream/80 leading-relaxed">
          Live buses are simulated and streamed via Socket.IO to mimic an MTC-style control center.
        </div>
      </GlassCard>
    </div>
  );
}

