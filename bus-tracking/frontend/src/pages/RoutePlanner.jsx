import React, { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import api from '../lib/api';

export default function RoutePlanner() {
  const [routes, setRoutes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data } = await api.get('/routes');
      if (!alive) return;
      setRoutes(data.routes || []);
      if (data.routes?.length) setSelected(data.routes[0].id);
    }
    load().catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadDetail() {
      if (!selected) return;
      setLoading(true);
      try {
        const { data } = await api.get(`/routes/${selected}`);
        if (!alive) return;
        setDetail(data);
      } finally {
        if (alive) setLoading(false);
      }
    }
    loadDetail().catch(() => setDetail(null));
    return () => {
      alive = false;
    };
  }, [selected]);

  return (
    <AppShell title="Route Planner">
      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-5">
        <GlassCard className="h-fit">
          <div className="text-sm font-semibold text-cream">Select a route</div>
          <div className="text-xs text-cream/60 mt-1">View stop timeline and distance</div>

          <div className="mt-4 space-y-2">
            {routes.map((r) => (
              <button
                key={r.id}
                onClick={() => setSelected(r.id)}
                className={`w-full text-left rounded-2xl border px-4 py-3 transition ${
                  selected === r.id
                    ? 'bg-cream/12 border-primary/35 shadow-soft'
                    : 'bg-cream/6 border-cream/12 hover:bg-cream/10 hover:border-cream/18'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-cream">{r.route_code}</div>
                  <Badge tone="teal">{r.distance_km} km</Badge>
                </div>
                <div className="text-xs text-cream/65 mt-1">{r.name}</div>
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-cream">
                {detail?.route?.route_code ? `${detail.route.route_code} • ${detail.route.name}` : 'Route details'}
              </div>
              <div className="text-sm text-cream/70 mt-1">{detail?.route?.description || '—'}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-cream/60">Base fare</div>
              <div className="text-2xl font-semibold text-cream">₹{detail?.route?.base_fare ?? '—'}</div>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-cream/12 bg-cream/6 p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-cream">Stop timeline</div>
              {loading ? <Badge tone="neutral">Loading…</Badge> : <Badge tone="sage">{detail?.stops?.length || 0} stops</Badge>}
            </div>

            <div className="mt-4 space-y-3">
              {(detail?.stops || []).map((s) => (
                <div key={s.id} className="flex items-start gap-3">
                  <div className="mt-1 h-3 w-3 rounded-full bg-teal/70 border border-cream/20" />
                  <div className="flex-1 rounded-2xl border border-cream/12 bg-cream/6 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-cream">
                        {s.stop_order}. {s.name}
                      </div>
                      <div className="text-xs text-cream/60">~{s.approx_minutes_from_start}m</div>
                    </div>
                    <div className="text-xs text-cream/60 mt-1">{s.area || 'Chennai'}</div>
                  </div>
                </div>
              ))}
              {!detail?.stops?.length ? (
                <div className="text-sm text-cream/70">Pick a route from the left panel.</div>
              ) : null}
            </div>

            <div className="mt-5 flex gap-2">
              <Button variant="ghost" onClick={() => setSelected(null)}>Clear</Button>
              <Button onClick={() => (window.location.href = '/app/search')}>Search buses on this route</Button>
            </div>
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}

