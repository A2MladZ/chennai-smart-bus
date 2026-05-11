import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useLiveTracking } from '../state/useLiveTracking';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function Dashboard() {
  const nav = useNavigate();
  const { updates, connected, lastTs } = useLiveTracking();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const { data } = await api.get('/bookings/my');
        if (!alive) return;
        setHistory(data.bookings || []);
      } catch {}
    }
    load();
    return () => {
      alive = false;
    };
  }, []);

  const occupancySeries = useMemo(() => {
    // mini synthetic series based on current occupancy snapshot
    const base = updates.reduce((a, b) => a + (b?.stats?.occupancy_pct || 0), 0) / Math.max(1, updates.length);
    const now = Date.now();
    return Array.from({ length: 12 }).map((_, i) => {
      const t = now - (11 - i) * 60_000;
      const drift = (Math.random() - 0.5) * 10;
      return { t, label: new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), occ: Math.max(5, Math.min(95, Math.round(base + drift))) };
    });
  }, [updates]);

  return (
    <AppShell title="Dashboard">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <GlassCard className="xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-cream">City Live Pulse</div>
              <div className="text-xs text-cream/60 mt-1">
                Socket.IO: {connected ? <span className="text-sage">Connected</span> : <span className="text-primary">Offline</span>}
                {lastTs ? <span className="ml-2">• Updated {Math.round((Date.now() - lastTs) / 1000)}s ago</span> : null}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => nav('/app/live')}>Open Live Map</Button>
              <Button onClick={() => nav('/app/search')}>Search & Book</Button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KPI label="Active buses" value={updates.length} tone="teal" />
            <KPI
              label="Avg occupancy"
              value={`${Math.round(updates.reduce((a, b) => a + (b?.stats?.occupancy_pct || 0), 0) / Math.max(1, updates.length))}%`}
              tone="sage"
            />
            <KPI
              label="Avg delay"
              value={`${Math.round(updates.reduce((a, b) => a + (b?.stats?.delay_mins || 0), 0) / Math.max(1, updates.length))}m`}
              tone="primary"
            />
            <KPI label="Today bookings" value={history.filter((b) => String(b.status) === 'CONFIRMED').length} tone="neutral" />
          </div>

          <div className="mt-6 h-56">
            <div className="text-xs font-semibold text-cream/70 mb-2">Occupancy trend (demo)</div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={occupancySeries}>
                <defs>
                  <linearGradient id="occFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C94B4B" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#3B7B7A" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(234,227,195,0.08)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'rgba(234,227,195,0.65)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(234,227,195,0.65)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(65,70,67,0.85)',
                    border: '1px solid rgba(234,227,195,0.18)',
                    borderRadius: 16,
                    color: '#EAE3C3'
                  }}
                />
                <Area type="monotone" dataKey="occ" stroke="#98B6A1" strokeWidth={2} fill="url(#occFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-cream">Recent bookings</div>
              <div className="text-xs text-cream/60 mt-1">Your latest tickets</div>
            </div>
            <Badge tone="teal">{history.length}</Badge>
          </div>

          <div className="mt-4 space-y-3">
            {history.slice(0, 6).map((b) => (
              <button
                key={b.id}
                onClick={() => nav(`/app/ticket/${b.id}`)}
                className="w-full text-left rounded-2xl border border-cream/12 bg-cream/6 hover:bg-cream/10 transition px-4 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-cream">{b.ticket_code}</div>
                  <Badge tone={b.status === 'CONFIRMED' ? 'sage' : 'primary'}>{b.status}</Badge>
                </div>
                <div className="text-xs text-cream/60 mt-1">
                  {b.route_code} • {b.bus_number}
                </div>
                <div className="text-xs text-cream/60 mt-1">
                  {b.source_stop_name} → {b.destination_stop_name}
                </div>
              </button>
            ))}
            {!history.length ? (
              <div className="rounded-2xl border border-cream/12 bg-cream/6 p-4 text-sm text-cream/70">
                No bookings yet. Search a bus and book a seat to generate a QR ticket.
              </div>
            ) : null}
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}

function KPI({ label, value, tone }) {
  return (
    <div className="rounded-3xl border border-cream/12 bg-cream/6 p-4 hover:bg-cream/8 transition">
      <div className="text-xs text-cream/65">{label}</div>
      <div className="mt-2 flex items-end justify-between">
        <div className="text-2xl font-semibold text-cream">{value}</div>
        <Badge tone={tone}>{label.split(' ')[0]}</Badge>
      </div>
    </div>
  );
}

