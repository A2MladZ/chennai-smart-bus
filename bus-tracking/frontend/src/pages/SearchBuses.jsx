import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import api from '../lib/api';
import { useNavigate } from 'react-router-dom';

export default function SearchBuses() {
  const nav = useNavigate();
  const [stops, setStops] = useState([]);
  const [query, setQuery] = useState({
    sourceStopId: '',
    destinationStopId: '',
    routeCode: '',
    busNumber: '',
    date: new Date().toISOString().slice(0, 10)
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    async function load() {
      const { data } = await api.get('/routes/stops');
      if (!alive) return;
      setStops(data.stops || []);
      if (!query.sourceStopId) {
        const s = (data.stops || []).find((x) => x.name === 'Chennai Central') || data.stops?.[0];
        const d = (data.stops || []).find((x) => x.name === 'Tambaram') || data.stops?.[1];
        setQuery((q) => ({
          ...q,
          sourceStopId: s?.id ? String(s.id) : '',
          destinationStopId: d?.id ? String(d.id) : ''
        }));
      }
    }
    load().catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canSearch = useMemo(() => Boolean(query.sourceStopId || query.destinationStopId || query.routeCode || query.busNumber), [query]);

  async function doSearch() {
    setLoading(true);
    try {
      const { data } = await api.get('/buses/search', { params: { ...query } });
      setResults(data.results || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!stops.length) return;
    if (!canSearch) return;
    doSearch().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stops.length]);

  return (
    <AppShell title="Search Buses">
      <GlassCard>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[220px]">
            <div className="text-xs font-semibold text-cream/70 mb-2">Source</div>
            <select
              value={query.sourceStopId}
              onChange={(e) => setQuery((q) => ({ ...q, sourceStopId: e.target.value }))}
              className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm"
            >
              <option value="" className="bg-dark">Any</option>
              {stops.map((s) => (
                <option key={s.id} value={s.id} className="bg-dark">
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[220px]">
            <div className="text-xs font-semibold text-cream/70 mb-2">Destination</div>
            <select
              value={query.destinationStopId}
              onChange={(e) => setQuery((q) => ({ ...q, destinationStopId: e.target.value }))}
              className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm"
            >
              <option value="" className="bg-dark">Any</option>
              {stops.map((s) => (
                <option key={s.id} value={s.id} className="bg-dark">
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-[150px]">
            <div className="text-xs font-semibold text-cream/70 mb-2">Date</div>
            <input
              type="date"
              value={query.date}
              onChange={(e) => setQuery((q) => ({ ...q, date: e.target.value }))}
              className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm"
            />
          </div>

          <div className="min-w-[160px]">
            <div className="text-xs font-semibold text-cream/70 mb-2">Route code</div>
            <input
              value={query.routeCode}
              onChange={(e) => setQuery((q) => ({ ...q, routeCode: e.target.value }))}
              placeholder="21G"
              className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm"
            />
          </div>

          <div className="min-w-[180px]">
            <div className="text-xs font-semibold text-cream/70 mb-2">Bus number</div>
            <input
              value={query.busNumber}
              onChange={(e) => setQuery((q) => ({ ...q, busNumber: e.target.value }))}
              placeholder="MTC 21G"
              className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm"
            />
          </div>

          <Button onClick={() => doSearch()} disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </Button>
        </div>
      </GlassCard>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        {results.map((r) => (
          <GlassCard key={r.schedule_id} className="hover:brightness-110 transition">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-lg font-semibold text-cream">
                  {r.route_code} <span className="text-cream/60">•</span> {r.bus_number}
                </div>
                <div className="text-sm text-cream/70 mt-1">{r.route_name}</div>
                <div className="text-xs text-cream/60 mt-2">
                  {r.source_stop.name} → {r.destination_stop.name}
                </div>
              </div>
              <div className="text-right">
                <Badge tone="teal">{r.bus_type}</Badge>
                <div className="mt-2 text-2xl font-semibold text-cream">₹{r.base_fare}</div>
                <div className="text-xs text-cream/60">Base fare</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <Stat label="Timing" value={`${r.start_time?.slice(0, 5)} – ${r.end_time?.slice(0, 5)}`} />
              <Stat label="Distance" value={`${r.distance_km} km`} />
              <Stat label="Seats" value={`${r.seat_availability.available}/${r.seat_availability.capacity}`} />
              <Stat label="ETA" value={r.live?.estimated_arrival_mins != null ? `${r.live.estimated_arrival_mins}m` : '—'} />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <Badge tone="sage">Occ {r.live?.occupancy_pct ?? '—'}%</Badge>
                <Badge tone={Number(r.live?.delay_mins || 0) > 6 ? 'primary' : 'neutral'}>Delay {r.live?.delay_mins ?? 0}m</Badge>
              </div>
              <Button
                onClick={() =>
                  nav('/app/booking', {
                    state: {
                      date: query.date,
                      schedule: r,
                      sourceStopId: query.sourceStopId || r.source_stop.id,
                      destinationStopId: query.destinationStopId || r.destination_stop.id
                    }
                  })
                }
              >
                Book Seats
              </Button>
            </div>
          </GlassCard>
        ))}

        {!results.length ? (
          <GlassCard className="lg:col-span-2">
            <div className="text-sm text-cream/70">No results yet. Try route codes like <span className="text-cream">21G</span>, <span className="text-cream">60A</span>, <span className="text-cream">45E</span>.</div>
          </GlassCard>
        ) : null}
      </div>
    </AppShell>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-cream/12 bg-cream/6 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-cream/55">{label}</div>
      <div className="text-sm font-semibold text-cream">{value}</div>
    </div>
  );
}

