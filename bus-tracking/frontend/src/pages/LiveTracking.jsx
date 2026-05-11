import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import api from '../lib/api';
import { useLiveTracking } from '../state/useLiveTracking';
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';

const CHENNAI_CENTER = [13.0827, 80.2707];

export default function LiveTracking() {
  const { updates, connected } = useLiveTracking();
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [selectedRoutePath, setSelectedRoutePath] = useState(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data } = await api.get('/routes');
      if (!alive) return;
      setRoutes(data.routes || []);
      if (!selectedRouteId && data.routes?.length) setSelectedRouteId(data.routes[0].id);
    }
    load().catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadPath() {
      if (!selectedRouteId) return;
      const { data } = await api.get(`/routes/${selectedRouteId}`);
      if (!alive) return;
      const coords = (data.route?.path_geojson?.coordinates || []).map(([lng, lat]) => [lat, lng]);
      setSelectedRoutePath(coords);
    }
    loadPath().catch(() => setSelectedRoutePath(null));
    return () => {
      alive = false;
    };
  }, [selectedRouteId]);

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) || null;

  const visible = useMemo(() => {
    if (!selectedRouteId) return updates;
    return updates.filter((u) => u.route_id === selectedRouteId);
  }, [updates, selectedRouteId]);

  return (
    <AppShell title="Live Tracking">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5">
        <GlassCard className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-cream">Chennai Live Map</div>
              <div className="text-xs text-cream/60 mt-1">
                Status: {connected ? <span className="text-sage">Connected</span> : <span className="text-primary">Offline</span>} •
                Showing <span className="text-cream">{visible.length}</span> buses
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedRouteId || ''}
                onChange={(e) => setSelectedRouteId(Number(e.target.value))}
                className="rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.id} className="bg-dark">
                    {r.route_code} • {r.name}
                  </option>
                ))}
              </select>
              <Button variant="ghost" onClick={() => setSelectedRouteId(null)}>
                All routes
              </Button>
            </div>
          </div>

          <div className="mt-4 rounded-3xl overflow-hidden border border-cream/12">
            <MapContainer center={CHENNAI_CENTER} zoom={11} style={{ height: 560, width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution="&copy; OpenStreetMap contributors"
              />

              {selectedRoutePath?.length ? (
                <Polyline
                  positions={selectedRoutePath}
                  pathOptions={{ color: '#3B7B7A', weight: 5, opacity: 0.85 }}
                />
              ) : null}

              {visible.map((u) => (
                <Marker key={u.bus_id} position={[u.pos.lat, u.pos.lng]}>
                  <Popup>
                    <div style={{ minWidth: 220 }}>
                      <div className="font-semibold">Bus #{u.bus_id}</div>
                      <div className="text-xs">Route ID: {u.route_id}</div>
                      <div className="text-xs">Occupancy: {u.stats.occupancy_pct}%</div>
                      <div className="text-xs">Delay: {u.stats.delay_mins}m</div>
                      <div className="text-xs">Next: {u.stop?.next || '—'} (ETA {u.stats.eta_to_next_stop_mins ?? '—'}m)</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </GlassCard>

        <div className="space-y-5">
          <GlassCard>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-cream">Route panel</div>
                <div className="text-xs text-cream/60 mt-1">ETA, occupancy and delays</div>
              </div>
              {selectedRoute ? <Badge tone="teal">{selectedRoute.route_code}</Badge> : <Badge tone="neutral">All</Badge>}
            </div>

            <div className="mt-4 space-y-3">
              {visible.slice(0, 10).map((u) => (
                <div key={u.bus_id} className="rounded-2xl border border-cream/12 bg-cream/6 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-semibold text-cream">Bus #{u.bus_id}</div>
                    <Badge tone={u.stats.delay_mins > 6 ? 'primary' : 'sage'}>{u.stats.delay_mins}m delay</Badge>
                  </div>
                  <div className="mt-1 text-xs text-cream/65">
                    {u.stop?.current || 'On route'} → <span className="text-cream">{u.stop?.next || '—'}</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <MiniStat label="ETA" value={`${u.stats.eta_to_next_stop_mins ?? '—'}m`} />
                    <MiniStat label="Occ" value={`${u.stats.occupancy_pct}%`} />
                    <MiniStat label="Speed" value={`${u.stats.speed_kmph}km/h`} />
                  </div>
                </div>
              ))}
              {!visible.length ? (
                <div className="rounded-2xl border border-cream/12 bg-cream/6 p-4 text-sm text-cream/70">
                  No active buses for this selection right now.
                </div>
              ) : null}
            </div>
          </GlassCard>

          <GlassCard>
            <div className="text-sm font-semibold text-cream">Nearby buses</div>
            <div className="text-xs text-cream/60 mt-1">
              Demo hint: use Live Map popups and the Search page to book quickly.
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {updates.slice(0, 6).map((u) => (
                <Badge key={u.bus_id} tone="neutral">
                  #{u.bus_id} • {u.stats.eta_to_next_stop_mins ?? '—'}m
                </Badge>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </AppShell>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-2xl border border-cream/12 bg-cream/6 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-cream/55">{label}</div>
      <div className="text-sm font-semibold text-cream">{value}</div>
    </div>
  );
}

