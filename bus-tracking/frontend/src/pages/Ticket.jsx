import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import api from '../lib/api';
import QRCode from 'qrcode.react';

export default function Ticket() {
  const { id } = useParams();
  const nav = useNavigate();
  const [booking, setBooking] = useState(null);
  const [seats, setSeats] = useState([]);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load() {
      try {
        const { data } = await api.get(`/bookings/${id}`);
        if (!alive) return;
        setBooking(data.booking);
        setSeats(data.seats || []);
      } catch (e) {
        setErr(e?.response?.data?.message || 'Failed to load ticket');
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => {
      alive = false;
    };
  }, [id]);

  const qrValue = useMemo(() => {
    if (!booking) return '';
    return JSON.stringify({
      ticket_code: booking.ticket_code,
      booking_id: booking.id,
      route: booking.route_code,
      bus: booking.bus_number,
      date: booking.travel_date,
      seats
    });
  }, [booking, seats]);

  async function cancel() {
    if (!booking || booking.status === 'CANCELLED') return;
    await api.post(`/bookings/${booking.id}/cancel`);
    const { data } = await api.get(`/bookings/${booking.id}`);
    setBooking(data.booking);
    setSeats(data.seats || []);
  }

  if (loading) {
    return (
      <AppShell title="Ticket">
        <GlassCard>Loading…</GlassCard>
      </AppShell>
    );
  }

  if (err) {
    return (
      <AppShell title="Ticket">
        <GlassCard>
          <div className="text-sm text-primary">{err}</div>
          <div className="mt-4">
            <Button onClick={() => nav('/app/history')}>Back to history</Button>
          </div>
        </GlassCard>
      </AppShell>
    );
  }

  return (
    <AppShell title="Ticket">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        <GlassCard className="p-6" >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-2xl font-semibold text-cream">{booking.ticket_code}</div>
              <div className="text-sm text-cream/70 mt-1">{booking.route_code} • {booking.route_name}</div>
              <div className="text-xs text-cream/60 mt-2">
                {booking.source_stop_name} → {booking.destination_stop_name} • {booking.travel_date}
              </div>
            </div>
            <div className="text-right">
              <Badge tone={booking.status === 'CONFIRMED' ? 'sage' : 'primary'}>{booking.status}</Badge>
              <div className="mt-2 text-xs text-cream/60">Bus</div>
              <div className="text-sm font-semibold text-cream">{booking.bus_number}</div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Info title="Seats" value={seats.join(', ') || '—'} />
            <Info title="Passengers" value={String(booking.seats_count)} />
            <Info title="Fare" value={`₹${booking.fare_total}`} />
          </div>

          <div className="mt-6 rounded-3xl border border-cream/12 bg-cream/6 p-5 flex items-center justify-between gap-5">
            <div>
              <div className="text-sm font-semibold text-cream">QR Ticket</div>
              <div className="text-xs text-cream/60 mt-1">Scan to verify booking details.</div>
              <div className="mt-4 flex gap-2">
                <Button variant="ghost" onClick={() => window.print()}>Download / Print</Button>
                <Button variant="danger" onClick={cancel} disabled={booking.status === 'CANCELLED'}>
                  {booking.status === 'CANCELLED' ? 'Cancelled' : 'Cancel booking'}
                </Button>
              </div>
            </div>

            <div className="rounded-3xl bg-cream p-4">
              <QRCode value={qrValue} size={148} bgColor="#EAE3C3" fgColor="#414643" level="M" includeMargin />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          <div className="text-sm font-semibold text-cream">Next actions</div>
          <div className="mt-4 space-y-2">
            <Button className="w-full" onClick={() => nav('/app/live')}>Track Live Buses</Button>
            <Button className="w-full" variant="ghost" onClick={() => nav('/app/search')}>Book Another Ticket</Button>
            <Button className="w-full" variant="ghost" onClick={() => nav('/app/history')}>View History</Button>
          </div>
          <div className="mt-4 text-xs text-cream/60">
            Tip: For demo realism, watch the Live Map and book a route that’s currently active.
          </div>
        </GlassCard>
      </div>
    </AppShell>
  );
}

function Info({ title, value }) {
  return (
    <div className="rounded-3xl border border-cream/12 bg-cream/6 px-4 py-3">
      <div className="text-[10px] uppercase tracking-wide text-cream/55">{title}</div>
      <div className="text-sm font-semibold text-cream mt-1">{value}</div>
    </div>
  );
}

