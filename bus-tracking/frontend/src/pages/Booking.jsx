import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import api from '../lib/api';

export default function Booking() {
  const nav = useNavigate();
  const loc = useLocation();
  const state = loc.state || {};
  const schedule = state.schedule;

  const [selected, setSelected] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  const capacity = schedule?.seat_availability?.capacity || schedule?.capacity || 52;
  const baseFare = Number(schedule?.base_fare || 0);

  const seats = useMemo(() => {
    return Array.from({ length: Math.min(60, Number(capacity) || 52) }).map((_, i) => String(i + 1));
  }, [capacity]);

  const total = useMemo(() => Number((baseFare * selected.length).toFixed(2)), [baseFare, selected.length]);

  if (!schedule) {
    return (
      <AppShell title="Booking">
        <GlassCard>
          <div className="text-sm text-cream/70">Open the Search page and choose a bus to book seats.</div>
          <div className="mt-4">
            <Button onClick={() => nav('/app/search')}>Go to Search</Button>
          </div>
        </GlassCard>
      </AppShell>
    );
  }

  function toggleSeat(seatNo) {
    setErr(null);
    setSelected((prev) => {
      const has = prev.includes(seatNo);
      if (has) return prev.filter((x) => x !== seatNo);
      if (prev.length >= 6) return prev;
      return [...prev, seatNo];
    });
  }

  async function confirm() {
    setErr(null);
    setLoading(true);
    try {
      const payload = {
        route_id: schedule.route_id,
        bus_id: schedule.bus_id,
        schedule_id: schedule.schedule_id,
        travel_date: state.date,
        source_stop_id: Number(state.sourceStopId || schedule.source_stop.id),
        destination_stop_id: Number(state.destinationStopId || schedule.destination_stop.id),
        seats: selected
      };
      const { data } = await api.post('/bookings', payload);
      nav(`/app/ticket/${data.booking_id}`);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Booking failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell title="Booking">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-5">
        <GlassCard>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-lg font-semibold text-cream">
                {schedule.route_code} • {schedule.bus_number}
              </div>
              <div className="text-sm text-cream/70 mt-1">{schedule.route_name}</div>
              <div className="text-xs text-cream/60 mt-2">
                {schedule.source_stop.name} → {schedule.destination_stop.name} • {state.date}
              </div>
            </div>
            <div className="text-right">
              <Badge tone="teal">{schedule.bus_type}</Badge>
              <div className="mt-2 text-sm text-cream/70">Base fare</div>
              <div className="text-2xl font-semibold text-cream">₹{baseFare}</div>
            </div>
          </div>

          <div className="mt-5 rounded-3xl border border-cream/12 bg-cream/5 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-cream">Select seats</div>
              <div className="flex gap-2">
                <Badge tone="sage">Selected {selected.length}/6</Badge>
                <Badge tone="neutral">Capacity {capacity}</Badge>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-6 sm:grid-cols-8 gap-2">
              {seats.map((seatNo) => {
                const on = selected.includes(seatNo);
                return (
                  <button
                    key={seatNo}
                    onClick={() => toggleSeat(seatNo)}
                    className={`h-10 rounded-2xl border text-sm font-semibold transition ${
                      on
                        ? 'bg-primary/25 border-primary/40 text-cream shadow-soft'
                        : 'bg-cream/8 border-cream/12 text-cream/80 hover:bg-cream/10 hover:border-cream/18'
                    }`}
                    title={`Seat ${seatNo}`}
                  >
                    {seatNo}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 text-xs text-cream/60">
              Tip: This is a demo seat picker. Availability conflicts are validated on booking.
            </div>
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          <div className="text-sm font-semibold text-cream">Booking summary</div>
          <div className="mt-4 space-y-3 text-sm">
            <Row k="Route" v={`${schedule.route_code}`} />
            <Row k="Bus" v={`${schedule.bus_number}`} />
            <Row k="Date" v={state.date} />
            <Row k="Seats" v={selected.length ? selected.join(', ') : '—'} />
            <Row k="Total" v={`₹${total}`} strong />
          </div>
          {err ? <div className="mt-4 text-sm text-primary">{err}</div> : null}
          <div className="mt-5 flex gap-2">
            <Button variant="ghost" onClick={() => nav('/app/search')}>Back</Button>
            <Button onClick={confirm} disabled={loading || !selected.length} className="flex-1">
              {loading ? 'Confirming…' : 'Confirm & Pay (Demo)'}
            </Button>
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}

function Row({ k, v, strong }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-cream/12 bg-cream/6 px-4 py-3">
      <div className="text-cream/65 text-xs font-semibold">{k}</div>
      <div className={`${strong ? 'text-cream font-semibold' : 'text-cream/90'} text-sm text-right`}>{v}</div>
    </div>
  );
}

