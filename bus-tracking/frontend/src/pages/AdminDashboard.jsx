import React, { useEffect, useMemo, useState } from 'react';
import AppShell from '../layouts/AppShell';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import api from '../lib/api';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [buses, setBuses] = useState([]);
  const [busForm, setBusForm] = useState({ bus_number: '', registration_no: '', bus_type: 'Ordinary', capacity: 52, is_active: true });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  async function loadAll() {
    setErr(null);
    setLoading(true);
    try {
      const [o, u, b, bu] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/users'),
        api.get('/admin/bookings'),
        api.get('/buses')
      ]);
      setOverview(o.data);
      setUsers(u.data.users || []);
      setBookings(b.data.bookings || []);
      setBuses(bu.data.buses || []);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Admin load failed');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll().catch(() => {});
  }, []);

  const revenueSeries = useMemo(() => {
    return (overview?.revenueByDay || []).map((x) => ({
      day: String(x.day).slice(5),
      amount: Number(x.amount || 0)
    }));
  }, [overview]);

  async function addBus() {
    setErr(null);
    try {
      await api.post('/admin/buses', busForm);
      setBusForm({ bus_number: '', registration_no: '', bus_type: 'Ordinary', capacity: 52, is_active: true });
      await loadAll();
    } catch (e) {
      setErr(e?.response?.data?.message || 'Failed to add bus');
    }
  }

  return (
    <AppShell title="Admin Dashboard">
      {err ? (
        <GlassCard className="mb-5">
          <div className="text-sm text-primary">{err}</div>
        </GlassCard>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <GlassCard className="xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-cream">Operations Overview</div>
              <div className="text-xs text-cream/60 mt-1">Revenue, bookings, users, active buses</div>
            </div>
            <Button variant="ghost" onClick={() => loadAll()} disabled={loading}>
              {loading ? 'Refreshing…' : 'Refresh'}
            </Button>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <KPI label="Users" value={overview?.metrics?.users ?? '—'} tone="teal" />
            <KPI label="Bookings" value={overview?.metrics?.bookings ?? '—'} tone="sage" />
            <KPI label="Revenue" value={`₹${Math.round(overview?.metrics?.revenue ?? 0)}`} tone="primary" />
            <KPI label="Active" value={overview?.metrics?.activeBuses ?? '—'} tone="neutral" />
          </div>

          <div className="mt-6 h-56">
            <div className="text-xs font-semibold text-cream/70 mb-2">Revenue (last 14 days)</div>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B7B7A" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#98B6A1" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(234,227,195,0.08)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'rgba(234,227,195,0.65)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(234,227,195,0.65)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(65,70,67,0.85)',
                    border: '1px solid rgba(234,227,195,0.18)',
                    borderRadius: 16,
                    color: '#EAE3C3'
                  }}
                />
                <Area type="monotone" dataKey="amount" stroke="#C94B4B" strokeWidth={2} fill="url(#revFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="h-fit">
          <div className="text-sm font-semibold text-cream">Add bus</div>
          <div className="text-xs text-cream/60 mt-1">Quick CRUD entry (demo)</div>

          <div className="mt-4 space-y-3">
            <Field label="Bus number">
              <input className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm" value={busForm.bus_number} onChange={(e) => setBusForm((f) => ({ ...f, bus_number: e.target.value }))} placeholder="MTC 12C" />
            </Field>
            <Field label="Registration">
              <input className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm" value={busForm.registration_no} onChange={(e) => setBusForm((f) => ({ ...f, registration_no: e.target.value }))} placeholder="TN-01-..." />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Type">
                <select className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm" value={busForm.bus_type} onChange={(e) => setBusForm((f) => ({ ...f, bus_type: e.target.value }))}>
                  {['Ordinary', 'Express', 'Deluxe', 'AC'].map((t) => (
                    <option key={t} value={t} className="bg-dark">{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Capacity">
                <input type="number" className="w-full rounded-2xl bg-cream/10 border border-cream/15 text-cream text-sm" value={busForm.capacity} onChange={(e) => setBusForm((f) => ({ ...f, capacity: Number(e.target.value) }))} />
              </Field>
            </div>
            <Button onClick={addBus} className="w-full">Add</Button>
          </div>
        </GlassCard>
      </div>

      <div className="mt-5 grid grid-cols-1 xl:grid-cols-2 gap-5">
        <GlassCard>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-cream">Buses</div>
            <Badge tone="neutral">{buses.length}</Badge>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-cream/70 text-left">
                  <th className="py-2 pr-4">Bus</th>
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Capacity</th>
                  <th className="py-2 pr-4">Active</th>
                </tr>
              </thead>
              <tbody>
                {buses.slice(0, 18).map((b) => (
                  <tr key={b.id} className="border-t border-cream/10">
                    <td className="py-2 pr-4 font-semibold text-cream">{b.bus_number}</td>
                    <td className="py-2 pr-4 text-cream/80">{b.bus_type}</td>
                    <td className="py-2 pr-4 text-cream/80">{b.capacity}</td>
                    <td className="py-2 pr-4">
                      <Badge tone={b.is_active ? 'sage' : 'primary'}>{b.is_active ? 'Yes' : 'No'}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-cream">Recent bookings</div>
            <Badge tone="neutral">{bookings.length}</Badge>
          </div>
          <div className="mt-4 space-y-3">
            {bookings.slice(0, 10).map((b) => (
              <div key={b.id} className="rounded-2xl border border-cream/12 bg-cream/6 px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-cream">{b.ticket_code}</div>
                  <Badge tone={b.status === 'CONFIRMED' ? 'sage' : 'primary'}>{b.status}</Badge>
                </div>
                <div className="text-xs text-cream/60 mt-1">
                  {b.user_name} • {b.route_code} • {b.bus_number} • ₹{b.fare_total}
                </div>
              </div>
            ))}
            {!bookings.length ? <div className="text-sm text-cream/70">No bookings found.</div> : null}
          </div>
        </GlassCard>
      </div>

      <div className="mt-5">
        <GlassCard>
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-cream">Users</div>
            <Badge tone="neutral">{users.length}</Badge>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-cream/70 text-left">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Email</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Created</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 20).map((u) => (
                  <tr key={u.id} className="border-t border-cream/10">
                    <td className="py-2 pr-4 font-semibold text-cream">{u.name}</td>
                    <td className="py-2 pr-4 text-cream/80">{u.email}</td>
                    <td className="py-2 pr-4">
                      <Badge tone={u.role === 'admin' ? 'primary' : 'teal'}>{u.role}</Badge>
                    </td>
                    <td className="py-2 pr-4 text-cream/80">{String(u.created_at).slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
        <Badge tone={tone}>{label}</Badge>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="text-xs font-semibold text-cream/70 mb-2">{label}</div>
      {children}
    </label>
  );
}

