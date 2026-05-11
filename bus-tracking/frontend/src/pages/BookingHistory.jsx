import React, { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import api from '../lib/api';
import { useNavigate } from 'react-router-dom';

export default function BookingHistory() {
  const nav = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  return (
    <AppShell title="Booking History">
      <GlassCard>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-cream">Your tickets</div>
            <div className="text-xs text-cream/60 mt-1">Download, view, or cancel (demo).</div>
          </div>
          <Button variant="ghost" onClick={() => load()} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-cream/70 text-left">
                <th className="py-3 pr-4">Ticket</th>
                <th className="py-3 pr-4">Route</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Seats</th>
                <th className="py-3 pr-4">Fare</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id} className="border-t border-cream/10">
                  <td className="py-3 pr-4 font-semibold text-cream">{b.ticket_code}</td>
                  <td className="py-3 pr-4 text-cream/80">{b.route_code} • {b.bus_number}</td>
                  <td className="py-3 pr-4 text-cream/80">{b.travel_date}</td>
                  <td className="py-3 pr-4 text-cream/80">{b.seats_count}</td>
                  <td className="py-3 pr-4 text-cream/80">₹{b.fare_total}</td>
                  <td className="py-3 pr-4">
                    <Badge tone={b.status === 'CONFIRMED' ? 'sage' : 'primary'}>{b.status}</Badge>
                  </td>
                  <td className="py-3 pr-2 text-right">
                    <Button variant="ghost" onClick={() => nav(`/app/ticket/${b.id}`)}>Open</Button>
                  </td>
                </tr>
              ))}
              {!bookings.length ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-cream/65">
                    No bookings yet. Head to Search to book your first ticket.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </AppShell>
  );
}

